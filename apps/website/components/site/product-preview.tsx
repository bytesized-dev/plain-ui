"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { flushSync } from "react-dom";

import { useProClosed } from "@/components/docs/pro-open";
import { ProStage } from "@/components/docs/pro-stage";
import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ExpandIcon } from "@/components/icons/expand";
import { Button } from "@/components/ui/button";
import type { Pictures } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { grow } from "./item/grow";
import { ItemFrame } from "./item/item-frame";
import { saves } from "./near";
import { PagePicture } from "./page-picture";
import { PreviewLink } from "./preview-link";
import { ASKED, coverNow, noCover, onCover, setCover, takeAsked } from "./product-cover";
import { ProductVideo } from "./product-video";
import { whenQuiet } from "./quiet";

/* How wide the preview is beside the sidebar. */
const SIZES = "(min-width: 1440px) 1160px, (min-width: 1024px) calc(100vw - 280px), 100vw";

/** The way into the whole window (ViewPreview), which gets the focus back. */
export const OPENS = "data-opens-whole";

/**
 * The preview of a product on its page. It comes with the picture of the card it grew out of (product-motion.tsx), until the app
 * runs. At /try/<product> it has the whole window: the same app in the same frame, so what someone did in it stays.
 */
export function ProductPreview({ slug, video, live, still, others, ...stage }: { slug: string; video?: boolean; live: string; /** The picture of its card. */ still: Pictures; /** The ones of the other products, which load when the page is done. */ others: Pictures[] } & React.ComponentProps<typeof ProStage>) {
  const closed = useProClosed();
  const known = useSyncExternalStore(onCover, coverNow, noCover);
  const cover = known?.slug === slug ? known : undefined;
  const there = cover?.there ?? true;
  const path = usePathname();
  const home = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [whole, setWhole] = useState<"open" | "leaving">();
  const moving = useRef<ReturnType<typeof grow>>(undefined);
  /* Back is on its way. */
  const closing = useRef(false);
  const address = `/try/${slug}`;

  /* So the next preview is there at once when someone goes from product to product. */
  const load = useEffectEvent(() => {
    const phone = matchMedia("(max-width: 639px)").matches;
    const dark = document.documentElement.classList.contains("dark");
    for (const one of others) {
      const wide = (dark ? one.dark : one.light) ?? one.light ?? one.dark;
      const picture = (phone && ((dark && one.phoneDark) || one.phone)) || wide;
      if (!picture) continue;
      const img = new Image();
      img.fetchPriority = "low";
      img.sizes = SIZES;
      if (picture.srcSet) img.srcset = picture.srcSet;
      img.src = picture.src;
    }
  });
  useEffect(() => (saves() ? undefined : whenQuiet(load)), []);

  const move = (out: boolean) => {
    moving.current?.stop();
    flushSync(() => setWhole(out ? "leaving" : "open"));
    const box = home.current!;
    const motion = grow(view.current!, { box, thing: { rect: box.getBoundingClientRect(), fills: true }, out });
    moving.current = motion;
    return motion.done.then((ended) => {
      if (!ended || moving.current !== motion) return false;
      /* At once. Stopping the motion first would show the whole window again for a frame. */
      if (out) flushSync(() => setWhole(undefined));
      motion.stop();
      moving.current = undefined;
      return true;
    });
  };
  const open = () => {
    if (whole === "open") return;
    void move(false);
    view.current?.focus({ preventScroll: true });
  };
  const close = () => {
    if (whole !== "open") return;
    void move(true).then((ended) => ended && document.querySelector<HTMLElement>(`[${OPENS}="${slug}"]`)?.focus({ preventScroll: true }));
  };
  const back = () => {
    if (closing.current) return;
    closing.current = true;
    /* The app in the frame can have steps of its own, and history.back() would go through those first. */
    const { navigation: nav } = window as { navigation?: Navigation };
    if (!nav?.canGoBack) return window.history.back();
    const { committed, finished } = nav.back();
    /* Firefox stops both when Next writes to the history in the same moment, and still goes back. */
    committed?.catch(() => {});
    finished?.catch(() => {
      closing.current = false;
    });
  };

  /* A press, Back and Forward, and a link to here from the search. */
  const follow = useEffectEvent((to: string) => {
    closing.current = false;
    if (takeAsked(slug)) {
      if (window.location.pathname !== address) window.history.pushState(null, "", address);
      open();
    } else if (to === address) open();
    else close();
  });
  useEffect(() => {
    let soon = 0;
    const heard = () => {
      const to = window.location.pathname;
      cancelAnimationFrame(soon);
      /* The browser scrolls the page back before the next frame, and an effect can't draw at once. */
      soon = requestAnimationFrame(() => follow(to));
    };
    heard();
    window.addEventListener(ASKED, heard);
    window.addEventListener("popstate", heard);
    return () => {
      cancelAnimationFrame(soon);
      window.removeEventListener(ASKED, heard);
      window.removeEventListener("popstate", heard);
    };
  }, [path]);
  /* Whoever leaves the page takes the whole window and the picture away with it. */
  useLayoutEffect(
    () => () => {
      moving.current?.stop();
      moving.current = undefined;
      setWhole(undefined);
      if (coverNow()?.slug === slug) setCover(undefined);
    },
    [slug],
  );

  /* The page under it holds still, and nothing in it can be reached. */
  const out = whole === "open";
  useLayoutEffect(() => {
    if (!out) return;
    const wide = document.body.clientWidth;
    document.documentElement.style.overflow = "hidden";
    document.body.style.paddingRight = `${document.body.clientWidth - wide}px`;
    const others: HTMLElement[] = [];
    for (let el: HTMLElement = view.current!; el !== document.body; el = el.parentElement!)
      for (const one of el.parentElement!.children) if (one !== el && one instanceof HTMLElement && !one.inert && !one.matches("script, style, [data-sonner-toaster]")) others.push(one);
    for (const el of others) el.inert = true;
    const title = document.title;
    const mine = `Preview of the ${stage.title} · Plain UI`;
    document.title = mine;
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.paddingRight = "";
      for (const el of others) el.inert = false;
      /* The next page can have its own by now. */
      if (document.title === mine) document.title = title;
    };
  }, [out, stage.title]);

  const escape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("[role=dialog][data-state=open]")) back();
  });
  useEffect(() => {
    if (!out) return;
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [out]);

  return (
    /* It keeps its place on the page while what is in it has the window. */
    <div ref={home} className={cn("relative aspect-[16/10] w-full rounded-card", !closed && "max-sm:aspect-[1/2] max-sm:max-h-[780px]")}>
      <div ref={view} tabIndex={whole && -1} role={whole && "dialog"} aria-modal={whole && true} aria-label={whole && `${stage.title}, preview`} className={whole ? "fixed inset-0 z-45 flex flex-col outline-none" : "size-full"}>
        <div data-item-behind hidden={!whole} className="absolute inset-0 bg-page" />
        <div data-item-around hidden={!whole} className={cn("relative h-13 shrink-0 items-center gap-1.5 px-3", whole && "flex")}>
          <Button variant="ghost" size="icon-sm" className="rounded-full text-ink-2" aria-label={`Back to the page of the ${stage.title}`} data-tip="Back" onClick={back}>
            <ArrowLeftIcon />
          </Button>
          <p className="min-w-0 flex-1 truncate text-[14.5px] font-medium">{stage.title}</p>
          <Button asChild variant="ghost" size="icon-sm" className="rounded-full text-ink-2">
            <PreviewLink slug={slug} live={live} aria-label={`Open the ${stage.title} in a new tab`} data-tip="Open in a new tab">
              <ExpandIcon />
            </PreviewLink>
          </Button>
        </div>
        <div data-item-stage className={cn("relative overflow-hidden bg-canvas dark:bg-surface", whole ? "min-h-0 flex-1" : "size-full rounded-card")}>
          <div data-item-room className={cn("absolute inset-0", closed && whole && "overflow-auto")}>
            {closed ? (
              <div data-item-thing="" data-item-sheet="" className="relative size-full">
                {video && !whole ? <ProductVideo key={stage.product} name={stage.product} title={stage.title} /> : <ProStage {...stage} />}
                <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-fill/90 px-3 py-1 text-[13px] text-ink">{video && !whole ? "Video preview" : "Linked screenshots"}</span>
                {cover?.picture && (
                  // eslint-disable-next-line @next/next/no-img-element -- the one of the card, made at this size already
                  <img src={cover.picture} alt="" data-item-cover decoding="sync" className={cn("pointer-events-none absolute inset-x-0 top-0 w-full", there && "opacity-0 transition-opacity duration-(--motion-base) motion-reduce:transition-none")} />
                )}
              </div>
            ) : (
              <ItemFrame item={{ name: stage.product, title: stage.title, picture: cover?.picture || undefined }} product={live} there={there} still={<PagePicture pictures={still} sizes={SIZES} eager className="rounded-none after:hidden sm:rounded-none" />} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

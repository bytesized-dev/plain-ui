"use client";

import { Suspense, useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";

import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { useLook } from "@/components/site/look";
import { phonePictures, ProPicture } from "@/components/site/pro-picture";
import { Button } from "@/components/ui/button";
import type { Pictures, ProLinks } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { ProLinksLayer } from "./pro-links";

export type ProView = {
  id: string;
  label: string;
  pictures?: Pictures;
  /** The name of its picture. Links on other pictures lead to it by this. */
  name?: string;
  /** Only a link on another picture leads to it, so the list leaves it out. */
  unlisted?: boolean;
};

/** The search opens the page or state that was asked for, as ?view=. It can ask for another one while the page is open. */
function AskedView({ onAsk }: { onAsk: (id: string) => void }) {
  const asked = useSearchParams().get("view");
  const ask = useEffectEvent(onAsk);
  useEffect(() => {
    if (asked) ask(asked);
  }, [asked]);
  return null;
}

const PHONE = "(max-width: 639px)";
const watchPhone = (tell: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};
export type Size = "desktop" | "phone";
const useOnPhone = () => useSyncExternalStore(watchPhone, () => window.matchMedia(PHONE).matches, () => false);

/** Where the links are on the pictures of a product. They load after the page, because it works without them. */
function useLinks(product: string) {
  const [links, setLinks] = useState<ProLinks>({});
  useEffect(() => {
    let here = true;
    import(`@/content/pro/links/${product}.json`).then(
      (file) => here && setLinks(file.default),
      () => {},
    );
    return () => {
      here = false;
    };
  }, [product]);
  return links;
}

/* The picture takes the whole width of its place. A phone is as tall as the wide page, in the middle. */
const PAGE = "relative w-full overflow-hidden bg-page after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-line";
const WIDE = "rounded-[12px] sm:rounded-card";
const NARROW = "max-w-[360px] rounded-[28px] sm:w-[max(31.25%,260px)]";
/* A button on top of a picture. */
const OVER = "border border-line bg-raised text-ink shadow-float";
const SIZES = "(min-width: 1200px) 1152px, 100vw";

/**
 * The preview of a whole product as pictures. The links on them can be pressed, so it can be clicked
 * through like the app. There is nothing under them: the size comes from the page (product-window.tsx),
 * the mode from the site, and the app itself opens in a tab of its own (components/site/preview-link.tsx).
 */
export function ProStage({
  title,
  views,
  product,
  start,
  mode: previewMode,
  size,
}: {
  title: string;
  /** The first one shows first. */
  views: ProView[];
  /** The name of the product, to make the links on its pictures work. */
  product: string;
  /** The view it opens on, when that is not the first. */
  start?: string;
  size?: Size;
  mode?: "light" | "dark";
}) {
  const onPhone = useOnPhone();
  const links = useLinks(product);
  const [at, setAt] = useState(start ?? views[0].id);
  /** The pages someone came through, for the back button. */
  const [before, setBefore] = useState<string[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const names = useMemo(() => new Map(views.flatMap((one) => (one.name ? [[one.name, one] as const] : []))), [views]);

  const view = views.find((one) => one.id === at) ?? views[0];
  const pictures = view.pictures ?? {};
  const site = useLook();
  const mode = previewMode ?? site.mode;
  /* Until someone picks a size, a phone gets the picture of the page on a phone. CSS does that, so it is right before this has loaded. */
  const follows = !size && Boolean(pictures.phone);
  const phone = (size ? size === "phone" : onPhone) && Boolean(pictures.phone);
  const spots = links[view.name ?? ""];

  const show = (id: string) => {
    setAt(id);
    /* The next page starts at its top. */
    if (stage.current && stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView({ block: "start" });
  };
  const go = (id: string) => {
    if (id === view.id) return;
    setBefore((all) => [...all, view.id]);
    show(id);
  };
  const back = () => {
    show(before.at(-1)!);
    setBefore((all) => all.slice(0, -1));
  };
  /* The picture of the next page is on its way before the press, so the page changes at once. */
  const reach = (to: string) => {
    const next = names.get(to)?.pictures;
    const shown = phone && next ? phonePictures(next) : next;
    const picture = shown?.[mode] ?? (phone ? shown?.light : undefined);
    if (!picture) return;
    const img = new Image();
    if (picture.srcSet) {
      img.sizes = SIZES;
      img.srcset = picture.srcSet;
    }
    img.src = picture.src;
  };
  const layer = (size: "wide" | "phone") => {
    const here = spots?.[size]?.filter(([, , , , to]) => names.has(to));
    if (!here?.length) return null;
    return <ProLinksLayer key={`${view.id}-${size}`} size={size} links={here} titleOf={(to) => names.get(to)!.label} onReach={reach} onOpen={(to) => go(names.get(to)!.id)} />;
  };

  const listed = views.filter((one) => !one.unlisted);
  /* Some pages have no link to press, most of them at phone size. Then a button goes to the next one. The links load late, and nothing is known before. */
  /* A flow has the picture of the screen it starts on, so from that screen it goes on after the flow. */
  const following = listed[(listed.findIndex((one) => one.id === view.id || (view.unlisted && one.name === view.name)) + 1) % listed.length];
  const stuck = Object.keys(links).length > 0 && !spots?.[phone ? "phone" : "wide"]?.some(([, , , , to]) => names.has(to));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <Suspense fallback={null}>
        <AskedView onAsk={(id) => views.some((one) => one.id === id && one.pictures) && setAt(id)} />
      </Suspense>
      <div ref={stage} className="scroll-mt-20">
        <div className="relative grid justify-items-center">
              {(follows || !phone) && (
                <div className={cn(PAGE, WIDE, follows && "max-sm:hidden")}>
                  <ProPicture pictures={pictures} mode={mode} alt={`${title}, ${view.label}`} sizes={SIZES} eager={!follows} />
                  {layer("wide")}
                </div>
              )}
              {(follows || phone) && (
                <div className={cn(PAGE, NARROW, follows && "sm:hidden")}>
                  <ProPicture pictures={phonePictures(pictures)} mode={mode} alt={`${title}, ${view.label}, on a phone`} eager={!follows} />
                  {layer("phone")}
                </div>
              )}
          {(before.length > 0 || stuck) && (
            <div className="absolute right-3 bottom-3 z-10 flex gap-1.5">
              {before.length > 0 && (
                <Button variant="secondary" size="icon-md" aria-label="Back to the page before" data-tip="Back" onClick={back} className={OVER}>
                  <ArrowLeftIcon />
                </Button>
              )}
              {stuck && (
                <Button variant="secondary" size="icon-md" aria-label="Go to the next page" data-tip="Next" onClick={() => go(following.id)} className={OVER}>
                  <ArrowRightIcon />
                </Button>
              )}
            </div>
          )}
        </div>

        <p role="status" className="sr-only">
          {view.label}
        </p>
      </div>
    </div>
  );
}

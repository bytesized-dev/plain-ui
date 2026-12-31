"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { flushSync } from "react-dom";

import { CONTENT_ID } from "@/lib/site";

import { BOX, THING, grow } from "./item/grow";
import { setCover } from "./product-cover";

/** The page of a product, and nothing under it. */
const PRODUCT = /^\/products\/([\w-]+)$/;
const slugOf = (path: string) => PRODUCT.exec(path)?.[1];
/** How long a page may take to come. After that it just comes. */
const LATE = 10_000;
/** How long a page that came may take to show the card. A list can load its cards. */
const SEARCH = 400;
const FADE = 240;

const main = () => document.getElementById(CONTENT_ID);
/** Next keeps a page that someone left, hidden. */
const seen = (el: Element | null | undefined): el is HTMLElement => !!el?.isConnected && el.getClientRects().length > 0;
const inWindow = (el: Element) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > 80 && top < innerHeight - 40;
};

const pageOf = (slug: string) => [...(main()?.querySelectorAll<HTMLElement>(`[data-product="${slug}"]`) ?? [])].find(seen);
const boxIn = (link: Element | null) => link?.closest("li")?.querySelector<HTMLElement>(BOX) ?? undefined;
/** The picture on the card of a product, where the page that shows has one. */
const cardOf = (slug: string) => {
  const link = [...(main()?.querySelectorAll<HTMLAnchorElement>(`a[href="/products/${slug}"]`) ?? [])].find((one) => seen(one) && seen(boxIn(one)));
  return link && { link, box: boxIn(link)! };
};
const pictureOf = (box: Element) => [...box.querySelectorAll("img")].find(seen)?.currentSrc ?? "";

/**
 * A still copy of the page that shows, at the place where it is. The page itself is gone as soon as the next one is here, and this
 * stays for the movement. It scrolls inside its box as the page did in the window, so what sticks to the top does that here too.
 */
function copyOf(page: HTMLElement) {
  const { top, left, width, height } = page.getBoundingClientRect();
  const box = document.createElement("div");
  box.ariaHidden = "true";
  box.dataset.pageCopy = "";
  box.style.cssText = `position:fixed;z-index:1;top:0;bottom:0;left:${left}px;width:${width}px;overflow:hidden;opacity:0;pointer-events:none`;
  const behind = document.createElement("div");
  behind.dataset.itemBehind = "";
  behind.style.cssText = "position:fixed;inset:0;background:var(--page)";
  const inner = document.createElement("div");
  inner.inert = true;
  inner.style.cssText = `position:relative;box-sizing:content-box;height:${height}px;padding-top:${top + scrollY}px;padding-bottom:100vh`;
  const body = document.createElement("div");
  body.className = page.className;
  body.style.cssText = `width:${width}px;height:${height}px`;
  for (const child of page.children) if (seen(child)) body.append(child.cloneNode(true));
  /* An icon can point at a part of itself by its id. */
  for (const el of body.querySelectorAll("svg:has([id])")) for (const { id } of el.querySelectorAll("[id]")) el.innerHTML = el.innerHTML.replaceAll(id, `copy-${id}`);
  for (const el of body.querySelectorAll("iframe, video, script, [role=status]")) el.remove();
  for (const el of body.querySelectorAll("*:not(svg *)")) for (const name of ["id", "name", "data-item", "data-product", "autofocus"]) el.removeAttribute(name);
  for (const img of body.querySelectorAll("img")) img.decoding = "sync";
  inner.append(body);
  box.append(behind, inner);
  /* In the shell, for its variables. */
  page.closest("[data-shell]")!.append(box);
  box.scrollTop = scrollY;
  return box;
}

type Trip = { to: string; stop: () => void };

/**
 * The card of a product grows into the preview on the page of that product, and Back puts it into its card again. It is the
 * movement of the library (item/grow.ts), only that here one page takes the place of another. Without a card, from the sidebar or
 * the search, the two pages fade into each other. It never holds up a page: Next opens it as always, and this only draws over it.
 */
export function ProductMotion() {
  const path = usePathname();
  /* On Back the address is the new one before anything here hears of it. */
  const at = useRef(path);
  useLayoutEffect(() => {
    at.current = path;
  }, [path]);

  useEffect(() => {
    let trip: Trip | undefined;
    /** Where the page of a product was opened from. Back to there goes into its card, and any other way comes out of one. */
    const from = new Map<string, string>();

    function start(to: string, link?: HTMLAnchorElement) {
      const here = at.current;
      const next = slugOf(to);
      const left = slugOf(here);
      const page = main();
      if (to === here || to === trip?.to || (!next && !left) || !page) return;
      /* A flow that is open over the page of its product is not another page. */
      if ((next && here.startsWith(`${to}/`)) || (left && to.startsWith(`${here}/`)) || to === `/try/${left}` || here === `/try/${next}`) return;
      trip?.stop();

      if (link && next) from.set(next, here);
      const back = !link && !!left && (!next || from.get(left) === to);
      const old = page.querySelector<HTMLElement>("[data-product]") && left ? pageOf(left) : ([...page.children].find(seen) as HTMLElement | undefined);
      if (!old) return;
      const pressed = !back && next ? (link ? page.contains(link) && boxIn(link) : cardOf(next)?.box) : undefined;
      const card = pressed && inWindow(pressed) ? pressed : undefined;
      const picture = card && pictureOf(card);
      const stage = back ? old.querySelector<HTMLElement>("[data-item-stage]") : null;
      const goes = !!stage && seen(stage) && stage.getBoundingClientRect().bottom > innerHeight / 4 && stage.getBoundingClientRect().top < innerHeight;
      card?.setAttribute("data-from", "");
      const copy = copyOf(page);
      card?.removeAttribute("data-from");
      const copied = copy.querySelector<HTMLElement>("[data-from]");

      let frame = 0;
      let motion: ReturnType<typeof grow> | undefined;
      let fade: Animation | undefined;
      let undo = () => {};
      const mine: Trip = {
        to,
        stop: () => {
          if (trip === mine) trip = undefined;
          cancelAnimationFrame(frame);
          undo();
          copy.remove();
          motion?.stop();
          fade?.cancel();
        },
      };
      trip = mine;

      const fades = () => {
        fade = copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: "ease-out", fill: "both" });
        fade.finished.then(mine.stop, () => {});
      };

      /** Out of its card, into the preview of the page that came. */
      const goIn = (view: HTMLElement) => {
        const target = view.querySelector<HTMLElement>("[data-item-stage]");
        if (!target || !copied || !next || !inWindow(target)) return fades();
        const rect = copied.getBoundingClientRect();
        flushSync(() => setCover({ slug: next, picture: picture ?? "", there: false }));
        /* Over the page that fades out. */
        target.style.zIndex = "2";
        undo = () => {
          target.style.zIndex = "";
          /* Someone who left already took it away. */
          setCover({ slug: next, picture: picture ?? "", there: true });
        };
        motion = grow(view, { box: copied, thing: { rect, fills: true }, under: copy });
        copied.style.visibility = "hidden";
        void motion.done.then((whole) => whole && mine.stop());
      };

      /** Out of the preview, back into its card in the list that came. */
      const goOut = ({ link, box }: NonNullable<ReturnType<typeof cardOf>>) => {
        const rect = box.getBoundingClientRect();
        const thing = copy.querySelector<HTMLElement>(`[data-item-stage] ${THING}`)!;
        /* What ran in it is not in the copy, and what the card shows is what it becomes. */
        const cover = document.createElement("img");
        cover.src = pictureOf(box);
        cover.alt = "";
        cover.decoding = "sync";
        cover.style.cssText = "position:absolute;inset:0 0 auto;width:100%";
        thing.append(cover);
        motion = grow(copy, { box, thing: { rect, fills: true }, out: true, under: "itself" });
        box.style.visibility = "hidden";
        undo = () => {
          box.style.visibility = "";
        };
        void motion.done.then((whole) => {
          if (!whole) return;
          mine.stop();
          /* Not when someone went on to something else since. */
          if (document.activeElement === document.body || !document.activeElement) link.focus({ preventScroll: true });
        });
      };

      const begun = performance.now();
      let gone = 0;
      let last = "";
      /* Each frame, before it is drawn: is the next page here, and does it stand still? */
      const look = (now: number) => {
        frame = requestAnimationFrame(look);
        /* Someone went on to something else before it came. */
        if (at.current !== here && at.current !== to) return mine.stop();
        if (!gone) {
          if (seen(old)) {
            copy.scrollTop = scrollY;
            if (now - begun > LATE) mine.stop();
            return;
          }
          gone = now;
          copy.style.opacity = "1";
          /* A second press of a double press would be on the page that came. */
          copy.style.pointerEvents = "auto";
        }
        const view = !back && next ? pageOf(next) : undefined;
        const found = goes && left ? cardOf(left) : undefined;
        if (!back && next && !view && now - gone < LATE) return;
        if (goes && !found && now - gone < SEARCH) return;
        const el = view ?? found?.box;
        if (found && !inWindow(found.box)) found.box.scrollIntoView({ block: "center", behavior: "instant" });
        /* The browser can still bring the list back to where it was. */
        const place = el && JSON.stringify(el.getBoundingClientRect());
        if (place && place !== last) {
          last = place;
          return;
        }
        cancelAnimationFrame(frame);
        if (view && card) goIn(view);
        else if (found) goOut(found);
        else fades();
      };
      frame = requestAnimationFrame(look);
    }

    const press = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.origin !== location.origin || !slugOf(link.pathname)) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      start(link.pathname, link);
    };
    /* The browser moved the page itself, as a swipe on a phone does. */
    const itself = (e: Event) => !!(e as Event & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
    /* Back and Forward. Next draws the other page while popstate is still being told, and may hear of it first. This comes before that. */
    const travels = (e: NavigateEvent) => {
      if (e.navigationType !== "traverse" || !e.destination.sameDocument || e.hashChange) return;
      if (itself(e)) trip?.stop();
      else start(new URL(e.destination.url).pathname);
    };
    /* For a browser without that. */
    const moved = (e: Event) => (itself(e) ? trip?.stop() : start(location.pathname));
    const { navigation } = window as { navigation?: Navigation };
    document.addEventListener("click", press, true);
    /* It comes after the page, so a test has to know when. */
    document.documentElement.dataset.productMotion = "";
    if (navigation) navigation.addEventListener("navigate", travels);
    else window.addEventListener("popstate", moved, true);
    return () => {
      document.removeEventListener("click", press, true);
      delete document.documentElement.dataset.productMotion;
      navigation?.removeEventListener("navigate", travels);
      window.removeEventListener("popstate", moved, true);
      trip?.stop();
    };
  }, []);
  return null;
}

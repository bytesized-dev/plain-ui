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
/** How long the still of a preview may take after its page. The page before it stays for that. */
const STILL = 3000;
/** How long a page that nobody waits for any more stays covered. */
const PASSES = 2400;
const FADE = 300;
const PUSH = 420;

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
/** The products in the order of the sidebar. */
const placeOf = (slug: string) => [...document.querySelectorAll<HTMLAnchorElement>('[data-sidebar] a[href^="/products/"]')].findIndex((link) => slugOf(link.pathname) === slug);
/** What a film shows now (product-film.ts). A film that is gone leaves its last picture. */
function draw(film: HTMLVideoElement, canvas: HTMLCanvasElement, last: number) {
  /* Safari's engine can show its beginning for a moment when it comes to another place. */
  if (film.readyState < 2 || film.currentTime < last) return last;
  /* A new size would empty it each time. */
  if (canvas.width !== film.videoWidth) {
    canvas.width = film.videoWidth;
    canvas.height = film.videoHeight;
  }
  canvas.getContext("2d")!.drawImage(film, 0, 0);
  return film.currentTime;
}
const pictureOf = (box: Element) => [...box.querySelectorAll("img")].find(seen)?.currentSrc ?? "";

/**
 * A still copy of the page that shows, at the place where it is. The page itself is gone as soon as the next one is here, and this
 * stays for the movement. It scrolls inside its box as the page did in the window, so what sticks to the top does that here too.
 * There is only one of each film, and it goes to the page that comes. So the copy has a canvas in its place, and `films` draws them again.
 */
function copyOf(page: HTMLElement) {
  const { top, left, width, height } = page.getBoundingClientRect();
  const box = document.createElement("div");
  box.ariaHidden = "true";
  box.dataset.pageCopy = "";
  /* Over a row of filters that sticks, and under the bar at the top. */
  box.style.cssText = `position:fixed;z-index:35;top:0;bottom:0;left:${left}px;width:${width}px;overflow:hidden;opacity:0;pointer-events:none`;
  const behind = document.createElement("div");
  behind.dataset.itemBehind = "";
  behind.style.cssText = "position:fixed;inset:0;background:var(--page)";
  const inner = document.createElement("div");
  inner.inert = true;
  inner.style.cssText = `position:relative;box-sizing:content-box;height:${height}px;padding-top:${top + scrollY}px;padding-bottom:100vh`;
  const body = document.createElement("div");
  body.className = page.className;
  body.style.cssText = `width:${width}px;height:${height}px`;
  const stands: (() => unknown)[] = [];
  const film = (one: HTMLVideoElement) => {
    /* Out of the window its still is enough. */
    if (!one.matches("[data-film][data-shows]") || !inWindow(one)) return "";
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 size-full object-cover";
    /* It just came here itself, with its last picture over it. */
    const held = one.parentElement!.querySelector("canvas");
    let last = 0;
    const stand = () => (last = draw(one, canvas, last));
    if (held) {
      canvas.width = held.width;
      canvas.height = held.height;
      canvas.getContext("2d")!.drawImage(held, 0, 0);
      last = Infinity;
    } else stand();
    stands.push(stand);
    return canvas;
  };
  /* A video is never cloned: the clone would load it once more, also when it is taken out at once, and Safari's engine can stop for good on that. */
  const cloned = (node: Node): Node | string => {
    if (node instanceof HTMLVideoElement) return film(node);
    if (node instanceof HTMLCanvasElement && node.parentElement!.querySelector("video[data-film]")) return "";
    if (!(node instanceof Element) || !node.querySelector("video")) return node.cloneNode(true);
    const clone = node.cloneNode() as Element;
    clone.append(...[...node.childNodes].map(cloned));
    return clone;
  };
  for (const child of page.children) if (seen(child)) body.append(cloned(child));
  const films = () => stands.forEach((stand) => stand());
  /* An icon can point at a part of itself by its id. */
  for (const el of body.querySelectorAll("svg:has([id])")) for (const { id } of el.querySelectorAll("[id]")) el.innerHTML = el.innerHTML.replaceAll(id, `copy-${id}`);
  for (const el of body.querySelectorAll("iframe, script, [role=status]")) el.remove();
  for (const el of body.querySelectorAll("*:not(svg *)")) for (const name of ["id", "name", "data-item", "data-product", "autofocus"]) el.removeAttribute(name);
  for (const img of body.querySelectorAll("img")) img.decoding = "sync";
  inner.append(body);
  box.append(behind, inner);
  /* In the shell, for its variables. */
  page.closest("[data-shell]")!.append(box);
  box.scrollTop = scrollY;
  return { copy: box, films };
}

type Trip = { to: string; stop: () => void; /** While its page before still covers the next one: hands that over, and ends. */ hand: () => (ReturnType<typeof copyOf> & { left?: string }) | undefined };

/**
 * The card of a product grows into the preview on the page of that product, and Back puts it into its card again. It is the
 * movement of the library (item/grow.ts), only that here one page takes the place of another. From one product to another in the
 * sidebar the next preview pushes the one before out of its place, from the side it has in that list. Without a preview on both
 * pages the first fades away before the second shows. It never holds up a page: Next opens it as always, and this only draws over it.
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
    /** Where someone was on the way to, one press after another, and did not wait for. */
    const given = new Set<string>();
    /** Where the page of a product grew out of a card. Back to there goes into it again. */
    const from = new Map<string, string>();

    function start(to: string, link?: HTMLAnchorElement) {
      const here = at.current;
      const next = slugOf(to);
      let left = slugOf(here);
      const page = main();
      if (to === here || to === trip?.to || (!next && !left) || !page) return;
      /* A flow that is open over the page of its product is not another page. */
      if ((next && here.startsWith(`${to}/`)) || (left && to.startsWith(`${here}/`))) return;
      /* And so is anything that was opened from it, which closes now (item/item-cards.tsx). */
      if (document.documentElement.dataset.over === to) return;
      if (trip) given.add(trip.to);
      else given.clear();
      /* When the page that came has not shown yet, someone still sees the one before it, so that goes on from here. */
      const held = trip?.hand();
      trip?.stop();

      const back = !link && !!left && (!next || from.get(left) === to);
      /* The page of a product can still be on its way, with nothing in it. */
      const old = (left && pageOf(left)) || ([...page.children].find(seen) as HTMLElement | undefined);
      if (!old) return held?.copy.remove();
      /* A link beside the page has a card too, when the page shows one of the same product. */
      const pressed = back || !next ? undefined : link && page.contains(link) ? boxIn(link) : !left || from.get(next) === here ? cardOf(next)?.box : undefined;
      const card = !held && pressed && inWindow(pressed) ? pressed : undefined;
      if (link && next) {
        if (card) from.set(next, here);
        else from.delete(next);
      }
      const picture = card && pictureOf(card);
      const stage = back ? old.querySelector<HTMLElement>("[data-item-stage]") : null;
      const goes = !held && !!stage && seen(stage) && stage.getBoundingClientRect().bottom > innerHeight / 4 && stage.getBoundingClientRect().top < innerHeight;
      card?.setAttribute("data-from", "");
      const { copy, films } = held ?? copyOf(page);
      if (held) left = held.left;
      card?.removeAttribute("data-from");
      const copied = copy.querySelector<HTMLElement>("[data-from]");

      let frame = 0;
      let motion: ReturnType<typeof grow> | undefined;
      const plays: Animation[] = [];
      let undo = () => {};
      let covers = !!held;
      const mine: Trip = {
        to,
        hand: () => {
          if (!covers) return;
          cancelAnimationFrame(frame);
          trip = undefined;
          return { copy, films, left };
        },
        stop: () => {
          if (trip === mine) trip = undefined;
          cancelAnimationFrame(frame);
          undo();
          copy.remove();
          motion?.stop();
          for (const play of plays) play.cancel();
        },
      };
      trip = mine;

      const fades = () => {
        const how: KeyframeAnimationOptions = { duration: FADE, fill: "both" };
        plays.push(
          copy.lastElementChild!.animate([{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], how),
          copy.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], how),
        );
        plays[1].finished.then(mine.stop, () => {});
      };

      /** From one product to another. What is around the preview is at the same place on both pages, so it changes at once, and only the previews move. */
      const pushes = (view: HTMLElement) => {
        const [before, after] = [copy, view].map((page) => [...page.querySelectorAll<HTMLElement>("[data-item-stage]")].find(seen));
        if (!before || !after || !left || !next) return fades();
        if (left === next || matchMedia("(prefers-reduced-motion: reduce)").matches) return mine.stop();
        copy.scrollTop = 0;
        const { left: x, width, top } = after.getBoundingClientRect();
        const was = before.getBoundingClientRect();
        /* A name with more lines, or a window of another size. */
        if (Math.abs(was.left - x) > 2 || Math.abs(was.width - width) > 2 || Math.abs(was.top - top) > 2) return fades();
        copy.firstElementChild!.remove();
        copy.style.pointerEvents = "none";
        (copy.lastElementChild as HTMLElement).style.visibility = "hidden";
        before.style.cssText = "visibility:visible;background:none";
        const way = placeOf(next) < placeOf(left) ? -100 : 100;
        const how: KeyframeAnimationOptions = { duration: PUSH, easing: "cubic-bezier(0.3, 0, 0.1, 1)", fill: "both" };
        plays.push(
          before.querySelector("[data-item-room]")!.animate([{ transform: "none" }, { transform: `translateY(${-way}%)` }], how),
          after.querySelector("[data-item-room]")!.animate([{ transform: `translateY(${way}%)` }, { transform: "none" }], how),
        );
        plays[0].finished.then(mine.stop, () => {});
      };

      /** Out of its card, into the preview of the page that came. */
      const goIn = (view: HTMLElement) => {
        const target = view.querySelector<HTMLElement>("[data-item-stage]");
        if (!target || !copied || !next || !inWindow(target)) return fades();
        const rect = copied.getBoundingClientRect();
        flushSync(() => setCover({ slug: next, picture: picture ?? "" }));
        /* Over the page that fades out. */
        target.style.zIndex = "36";
        undo = () => {
          target.style.zIndex = "";
        };
        motion = grow(view, { box: copied, thing: { rect, fills: true }, under: copy });
        copied.style.visibility = "hidden";
        void motion.done.then((whole) => whole && mine.stop());
      };

      /** Out of the preview, back into its card in the list that came. */
      const goOut = ({ link, box }: NonNullable<ReturnType<typeof cardOf>>) => {
        const rect = box.getBoundingClientRect();
        const thing = copy.querySelector<HTMLElement>(`[data-item-stage] ${THING}`)!;
        /* Its film is in the card already, and the copy shows it until that is there. Without one it becomes what the card shows. */
        if (thing.querySelector("canvas")) {
          const play = () => {
            films();
            frame = requestAnimationFrame(play);
          };
          play();
        } else {
          const cover = document.createElement("img");
          cover.src = pictureOf(box);
          cover.alt = "";
          cover.decoding = "sync";
          cover.style.cssText = "position:absolute;inset:0 0 auto;width:100%";
          thing.append(cover);
        }
        motion = grow(copy, { box, thing: { rect, fills: true }, out: true, under: "itself" });
        /* Not with visibility: Safari's engine can stop for good when a video that plays is hidden like that. */
        box.style.opacity = "0";
        undo = () => {
          box.style.opacity = "";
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
      /** The still of the next preview: on its way, or there. */
      let still: "comes" | "there" | undefined;
      /* Each frame, before it is drawn: is the next page here, and does it stand still? */
      const look = (now: number) => {
        frame = requestAnimationFrame(look);
        /* It opened over the page. */
        if (at.current === to && document.documentElement.dataset.over === here) return mine.stop();
        /* Someone went on to something else before it came. */
        const passes = at.current !== here && at.current !== to;
        if (passes && !given.has(at.current)) return mine.stop();
        if (!gone) {
          if (seen(old)) {
            if (!held) copy.scrollTop = scrollY;
            if (now - begun > LATE) mine.stop();
            return;
          }
          gone = now;
          films();
          copy.style.opacity = "1";
          covers = true;
          /* A second press of a double press would be on the page that came. */
          copy.style.pointerEvents = "auto";
        }
        /* A page that was pressed before this one can still come first. Nobody asks for it any more, so it stays covered for a while. */
        if (passes) {
          if (now - gone < PASSES) return;
          cancelAnimationFrame(frame);
          covers = false;
          return fades();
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
        /* A card brings its own picture. Without one the page before waits for the still, so the preview is never empty. */
        if (view && !card && still !== "there") {
          const img = [...view.querySelectorAll<HTMLImageElement>("[data-item-stage] img")].find(seen);
          /* A lazy one can wait until nothing lies over it. */
          if (img) img.loading = "eager";
          if (!still && img?.complete) {
            still = "comes";
            const come = () => void (still = "there");
            img.decode().then(come, come);
          }
          /* Another tab is open, or the preview is on its way. */
          if (!img && (location.hash || now - gone > SEARCH)) still = "there";
          if (now - gone < STILL && still !== "there") return;
        }
        cancelAnimationFrame(frame);
        covers = false;
        if (view && card) goIn(view);
        else if (found) goOut(found);
        else if (view && left) pushes(view);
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

const OPENING = 480;
const CLOSING = 400;
/* It sets off softly and settles slowly. --motion-out leaps at the start, which shows over a way this long. */
const EASE = "cubic-bezier(0.3, 0, 0.1, 1)";
/* The same seen from the other end, for motion that is played backwards. */
const BACK = "cubic-bezier(0.9, 0, 0.7, 1)";

/** The parts of a card and of the view that lie on each other when it opens. */
export const BOX = "[data-item-box]";
export const THING = "[data-item-thing]";
/** The thing is a whole page. Its card shows it from the top, so the tops lie on each other. */
const SHEET = "data-item-sheet";
/** The bar at the top of the site. It is not there while a view is open. */
export const BAR = "[data-site-bar]";

const middle = ({ left, top, width, height }: DOMRect) => [left + width / 2, top + height / 2] as const;
export const corner = (el: Element) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

/**
 * Grows the stage of a view out of the card it belongs to, or shrinks it back into it. The stage moves and is
 * cut to the shape of the card. What is in it travels along from its place in the card, as large as it is there.
 * What is around the stage fades in at its place. Only transform, clip-path and opacity change, so nothing is laid out
 * again on the way. Without a card in sight, and for less motion, it fades.
 */
export function grow(view: HTMLElement, { box, thing, out = false, under, within }: { /** The box of the card, or where it was when it is gone by now. */ box?: Element | { rect: DOMRect; round: number } | null; /** Where the thing is in that box, and how large. */ thing?: { rect: DOMRect; scale?: number; /** It is as wide as the box, and starts at its top. */ fills?: boolean }; out?: boolean; /** The view is a page and not over one. This is the page before it, which fades out, and the bar at the top stays. `"itself"` when `view` is the page that goes back into a card. */ under?: HTMLElement | "itself"; /** The card was in the view itself, which stays and has something else in it now. */ within?: boolean }) {
  const stage = view.querySelector<HTMLElement>("[data-item-stage]")!;
  /* Another example can be in the place of the one that came out of the card. */
  const inside = [...view.querySelectorAll<HTMLElement>(`[data-item-stage] ${THING}`)].find((el) => el.getClientRects().length);
  const options: KeyframeAnimationOptions = { duration: out ? CLOSING : OPENING, easing: EASE, fill: "both", direction: out ? "reverse" : "normal" };
  /* Played backwards, the easing turns around too, so the way back gets its mirror. */
  if (out) options.easing = BACK;
  const motions: Animation[] = [];
  const play = (el: Element, frames: Keyframe[], more?: KeyframeAnimationOptions) => motions.push(el.animate(frames, { ...options, ...more }));

  /* A card can be taller than a low stage. The shape of the card cuts it on the way, and not the stage. */
  const cuts = [stage, view.querySelector<HTMLElement>("[data-item-room]")!];
  const to = stage.getBoundingClientRect();
  /* Before anything moves. */
  const now = inside?.getBoundingClientRect();
  const from = box && ("rect" in box ? box.rect : box.getBoundingClientRect());
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = from && from.width > 0 && from.bottom > 0 && from.top < innerHeight;

  /* One page after the other: what is on the first is gone before its ground lets the second through, so their words never lie on each other. */
  if (under && under !== "itself") {
    play(under.lastElementChild!, [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0 }], { easing: "linear" });
    play(under, [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0, offset: 0.75 }, { opacity: 0 }], { easing: "linear" });
  } else if (under) play(view.querySelector("[data-item-behind]")!, [{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], { easing: "linear" });
  else if (!within) play(view.querySelector("[data-item-behind]")!, [{ opacity: 0 }, { opacity: 1 }], { easing: "ease-out" });
  const bar = under || within ? null : document.querySelector(BAR);
  /* What is in it goes first. Its background waits until the page under it is covered, or that would shine through. */
  if (bar) {
    play(bar.firstElementChild!, [{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { easing: "linear" });
    play(bar, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { easing: "linear" });
  }
  if (!under || under === "itself") for (const el of view.querySelectorAll("[data-item-around]")) play(el, out ? [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { easing: "linear" });

  if (calm || !seen) play(stage, under ? [{ opacity: 0 }, { opacity: 0, offset: out ? 0.6 : 0.25 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 1 }], under ? { easing: "linear" } : {});
  else {
    const [cardX, cardY] = middle(from);
    const [x, y] = middle(to);
    const dx = cardX - x;
    const dy = cardY - y;
    const sides = (to.width - from.width) / 2;
    const ends = (to.height - from.height) / 2;
    /* The graphics card and the page each move a part of this, and while the next page starts up they don't keep step: the picture
       slips out of its frame. A property that only the page can change keeps all of it together. */
    const [first, last] = under ? [{ outlineOffset: "0px" }, { outlineOffset: "1px" }] : [];
    play(stage, [
      { transform: `translate(${dx}px, ${dy}px)`, clipPath: `inset(${ends}px ${sides}px round ${"rect" in box! ? box.round : corner(box!)}px)`, ...first },
      { transform: "none", clipPath: `inset(0px round ${corner(stage)}px)`, ...last },
    ]);
    if (inside && now && thing) {
      const [thingX, thingY] = middle(thing.rect);
      const [insideX, insideY] = middle(now);
      /* An icon that is still on its way has no size. */
      const scale = thing.scale ?? (thing.rect.width && now.width ? thing.rect.width / now.width : 1);
      const page = thing.fills || inside.hasAttribute(SHEET);
      const fits = page ? thing.rect.top + (now.height * scale) / 2 : thingY;
      /* The picture on a card can be taller than the stage, and shows whole until it is there. */
      if (page) inside.style.overflow = "visible";
      for (const el of cuts) el.style.overflow = "visible";
      play(inside, [{ transform: `translate(${thingX - insideX - dx}px, ${fits - insideY - dy}px) scale(${scale})`, ...first }, { transform: "none", ...last }]);
    }
  }
  return {
    done: Promise.all(motions.map((motion) => motion.finished)).then(
      () => true,
      () => false,
    ),
    stop: () => {
      if (inside) inside.style.overflow = "";
      for (const el of cuts) el.style.overflow = "";
      motions.forEach((motion) => motion.cancel());
    },
  };
}

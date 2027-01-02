import { useEffect, useEffectEvent, useRef, useState } from "react";

export const glide = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");

/**
 * The options button of the bar at the bottom. The options stand under the preview, so one press goes to them and the next one
 * back to where someone was. They count as open while they are in the upper part of the window, however someone got there.
 */
export function useOptions(inspector: React.RefObject<HTMLElement | null>, state?: "ready" | "open" | "leaving") {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  /* What was last asked for. A second press can come before React has drawn the first. */
  const is = useRef(false);
  /* Where the page is on its way to, until it gets there or someone takes over. */
  const going = useRef<number>(null);
  const from = useRef(0);
  const set = (next: boolean) => setOpen((is.current = next));
  /* Over a list the view scrolls by itself, and on a page of its own the window does. */
  const scroller = () => inspector.current!.closest<HTMLElement>('[data-item-view="open"]') ?? (document.scrollingElement as HTMLElement);
  /* Where there is no button, the options are beside the preview, and there is nothing to open. */
  const inReach = () => !!ref.current?.getClientRects().length;
  const there = () => {
    const el = scroller();
    const atEnd = el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const { top, bottom } = inspector.current!.getBoundingClientRect();
    /* Further down in the docs they are out of sight again, and a press goes back to them. */
    return inReach() && bottom > 0 && (top < window.innerHeight / 3 || atEnd);
  };
  const go = (top: number) => {
    const el = scroller();
    /* One that is still on its way the other way has to be turned around, even where it has not moved yet. */
    const moving = going.current !== null;
    going.current = Math.max(0, Math.min(top, el.scrollHeight - el.clientHeight));
    if (!moving && Math.abs(el.scrollTop - going.current) < 2) going.current = null;
    else el.scrollTo({ top: going.current, behavior: glide() });
  };
  const toggle = () => {
    const el = scroller();
    if (is.current) {
      set(false);
      go(from.current);
    } else {
      /* On the way back, the place to return to is still the one from before. */
      if (going.current === null) from.current = el.scrollTop;
      set(true);
      go(el.scrollTop + inspector.current!.getBoundingClientRect().top - 16);
    }
  };
  const look = useEffectEvent(() => {
    if (going.current !== null) {
      if (Math.abs(scroller().scrollTop - going.current) >= 2) return;
      going.current = null;
    } else set(there());
  });
  /* A finger, a wheel or a key that scrolls takes over from the way there. */
  const took = useEffectEvent((e: Event) => {
    if (!(e.target instanceof Node && ref.current?.parentElement?.contains(e.target))) going.current = null;
  });
  const escape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || !is.current || !inReach() || inspector.current!.closest("main[inert]")) return;
    /* A menu, a dialog or a field closes first. */
    if (document.querySelector("[data-radix-popper-content-wrapper], [role=dialog][data-state=open]") || (e.target as Partial<Element>).closest?.("[data-escape]")) return;
    e.preventDefault();
    toggle();
  });
  useEffect(() => {
    if (state !== undefined && state !== "open") return;
    const takes = ["touchstart", "wheel", "keydown", "pointerdown"];
    document.addEventListener("scroll", look, { capture: true, passive: true });
    window.addEventListener("resize", look);
    for (const type of takes) document.addEventListener(type, took, { capture: true, passive: true });
    /* Before the one that goes back to the list. */
    window.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("scroll", look, { capture: true });
      window.removeEventListener("resize", look);
      for (const type of takes) document.removeEventListener(type, took, { capture: true });
      window.removeEventListener("keydown", escape, true);
    };
  }, [state]);
  /** Someone goes elsewhere, so nothing is on its way any more. */
  const leave = () => {
    if (going.current !== null) scroller().scrollTo({ top: going.current, behavior: "instant" });
    going.current = null;
    set(false);
  };
  return { ref, open, toggle, leave };
}

import { useEffect, useLayoutEffect, useRef } from "react";

/* The address whose place was brought back. A reload brings it back once, not each time someone comes to the list again. */
let done = "";

/**
 * A long list grows while someone scrolls, so a reload would bring back only its start. This keeps how far it had grown and
 * where the window was, and puts both back when the same page is loaded again.
 */
export function useKeptPlace<Grown>(grown: Grown, setGrown: (grown: Grown) => void, /** A list that is only there to look at. */ off?: boolean) {
  const now = useRef(grown);
  const back = useRef<{ grown: Grown; y: number }>(null);
  useEffect(() => {
    now.current = grown;
  }, [grown]);
  useEffect(() => {
    if (off) return;
    const path = location.pathname;
    const name = `plain-place:${path}`;
    const keep = () => {
      /* Something of the list can be open over it, and then the address is the one of that. */
      if (location.pathname === path) sessionStorage.setItem(name, JSON.stringify({ grown: now.current, y: scrollY }));
    };
    window.addEventListener("pagehide", keep);
    const loaded = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (done !== path && loaded && loaded.type !== "navigate" && new URL(loaded.name).pathname === path) {
      done = path;
      const kept = sessionStorage.getItem(name);
      if (kept) {
        back.current = JSON.parse(kept);
        setGrown(back.current!.grown);
      }
    }
    /* Someone who scrolls before the list has come is where they want to be. */
    const took = () => (back.current = null);
    const hands = ["wheel", "touchmove", "keydown", "pointerdown"];
    for (const name of hands) window.addEventListener(name, took, { passive: true });
    return () => {
      window.removeEventListener("pagehide", keep);
      for (const name of hands) window.removeEventListener(name, took);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the list is first there
  }, []);
  /* Only once the list is as long as it was can the window be where it was. */
  useLayoutEffect(() => {
    if (!back.current || JSON.stringify(grown) !== JSON.stringify(back.current.grown)) return;
    const { y } = back.current;
    back.current = null;
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
  }, [grown]);
}

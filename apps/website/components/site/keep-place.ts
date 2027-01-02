import { useEffect, useLayoutEffect, useRef } from "react";

/* The address whose place was brought back. A reload brings it back once, not each time someone comes to the list again. */
let done = "";

type Place<Grown> = { grown: Grown; y: number; /** Something of the list was open over it when the page was left. */ under?: boolean };
const keyOf = (path: string) => `plain-place:${path}`;
/* Someone came here with Back or Forward, and not by a press on a link. */
let travels = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => (travels = true), true);
  window.addEventListener("click", () => (travels = false), true);
}

/** What was kept for this page, when it was loaded again, or someone came back to it after they had loaded what was open over it. */
function keptPlace<Grown>(path: string) {
  const kept = JSON.parse(sessionStorage.getItem(keyOf(path)) ?? "null") as Place<Grown> | null;
  if (!kept) return;
  const loaded = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const again = done !== path && !!loaded && loaded.type !== "navigate" && new URL(loaded.name).pathname === path;
  return again || (kept.under && travels) ? kept : undefined;
}
/** The list of this page has to come at once, because someone was further down in it. */
export const hasKeptPlace = () => !!keptPlace(window.location.pathname);

/**
 * A long list grows while someone scrolls, so a reload would bring back only its start. This keeps how far it had grown and
 * where the window was, and puts both back when the same page is loaded again.
 */
export function useKeptPlace<Grown>(grown: Grown, setGrown: (grown: Grown) => void, /** A list that is only there to look at. */ off?: boolean) {
  const now = useRef(grown);
  const back = useRef<{ grown: Grown; y: number }>(null);
  /* Only once the list is as long as it was can the window be where it was. */
  const settle = (grown: Grown) => {
    if (!back.current || JSON.stringify(grown) !== JSON.stringify(back.current.grown)) return;
    const { y } = back.current;
    back.current = null;
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
  };
  useEffect(() => {
    now.current = grown;
  }, [grown]);
  useEffect(() => {
    if (off) return;
    const path = location.pathname;
    const keep = () => {
      /* Something of the list can be open over it, and then the address is the one of that. */
      sessionStorage.setItem(keyOf(path), JSON.stringify({ grown: now.current, y: scrollY, under: location.pathname !== path } satisfies Place<Grown>));
    };
    window.addEventListener("pagehide", keep);
    const kept = keptPlace<Grown>(path);
    if (kept) {
      done = path;
      sessionStorage.removeItem(keyOf(path));
      back.current = kept;
      setGrown(kept.grown);
      /* It can be as long as it was already, and then nothing changes that would say so. */
      settle(now.current);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `settle` is new each time, and only the length counts
  useLayoutEffect(() => settle(grown), [grown]);
}

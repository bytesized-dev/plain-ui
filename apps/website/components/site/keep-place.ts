import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/* The address whose place was brought back. A reload brings it back once, not each time someone comes to the list again. */
let done = "";

type Place<Grown> = { grown: Grown; y: number; /** Something of the list was open over it when the page was left. */ under?: boolean };
const keyOf = (path: string) => `plain-place:${path}`;
declare global {
  interface Window {
    /** Someone came here with Back or Forward, and not by a press on a link (lib/steps-script.ts). */
    plainTravels?: boolean;
  }
}

/** What was kept for this page, when it was loaded again, or someone came back to it after they had loaded what was open over it. */
function keptPlace<Grown>(path: string) {
  const kept = JSON.parse(sessionStorage.getItem(keyOf(path)) ?? "null") as Place<Grown> | null;
  if (!kept) return;
  const loaded = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const again = done !== path && !!loaded && loaded.type !== "navigate" && new URL(loaded.name).pathname === path;
  return again || (kept.under && window.plainTravels) ? kept : undefined;
}
/** The list of this page has to come at once, because someone was further down in it. */
export const hasKeptPlace = (path: string) => !!keptPlace(path);

/**
 * A long list grows while someone scrolls, so a reload would bring back only its start. This keeps how far it had grown and
 * where the window was, and puts both back when the same page is loaded again.
 */
export function useKeptPlace<Grown>(grown: Grown, setGrown: (grown: Grown) => void, /** A list that is only there to look at. */ off?: boolean, /** The address of its page, where something else can be open at first. */ of?: string) {
  /* Not the one of the window: on the way back that is the next page already, while the one before still shows. */
  const here = usePathname();
  const [path] = useState(of ?? here);
  const now = useRef(grown);
  const back = useRef<{ grown: Grown; y: number }>(null);
  /* Not before the window is there: the list can be drawn anew while it still loads, and the new one has to find it too. */
  const used = () => {
    back.current = null;
    done = path;
    sessionStorage.removeItem(keyOf(path));
  };
  /* Only once the list is as long as it was can the window be where it was. */
  const settle = (grown: Grown) => {
    if (!back.current || JSON.stringify(grown) !== JSON.stringify(back.current.grown)) return;
    const { y } = back.current;
    used();
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
  };
  useEffect(() => {
    now.current = grown;
  }, [grown]);
  useEffect(() => {
    if (off) return;
    const keep = () => {
      /* It is left again before the window was back there, so what was kept still holds. */
      if (back.current) return;
      /* Something of the list can be open over it, and then the address is the one of that. */
      sessionStorage.setItem(keyOf(path), JSON.stringify({ grown: now.current, y: scrollY, under: location.pathname !== path } satisfies Place<Grown>));
    };
    window.addEventListener("pagehide", keep);
    const kept = keptPlace<Grown>(path);
    if (kept) {
      back.current = kept;
      setGrown(kept.grown);
      /* It can be as long as it was already, and then nothing changes that would say so. */
      settle(now.current);
    }
    /* Someone who scrolls before the list has come is where they want to be. */
    const took = () => back.current && used();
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

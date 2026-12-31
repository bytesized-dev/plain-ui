"use client";

import { useEffect, useRef } from "react";

/** The look of a name that shows over an icon: ink, small and round. The wall of icons draws its own, because it stands on the cell. */
export const TIP = "pointer-events-none rounded-pill bg-ink px-2 py-0.5 text-[11.5px] whitespace-nowrap text-page";

/**
 * The names of the buttons that are only an icon, for the whole page: a button says its own in `data-tip`, and needs an
 * `aria-label` too. One element shows all of them, in the top layer, so nothing cuts it off, also in fullscreen. It is not a tooltip of
 * the kit: that one takes Escape for itself, and an open preview closes with that key.
 */
export function Tips() {
  const tip = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = tip.current!;
    if (!el.showPopover) return;
    let stop: (() => void) | undefined;
    let gone = false;
    /* It comes after the page, so no page waits for it. */
    import("./tips-run").then(
      ({ runTips }) => {
        if (!gone) stop = runTips(el);
      },
      () => {},
    );
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  /* The button has the same words for a screen reader. */
  return <span ref={tip} popover="manual" aria-hidden className={`${TIP} fixed inset-auto m-0 border-0`} />;
}

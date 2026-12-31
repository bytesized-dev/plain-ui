import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { watchSwipe, type Swipe } from "@/components/site/swipe";

/** The one beside the open one, as far as it can be shown before it is opened. */
export type Beside = { name: string; title: string; picture?: string; /** The component itself can be drawn. */ demo?: boolean; /** And so can a free gradient, which has no picture. */ gradient?: boolean };
type Place = { onStep: (by: 1 | -1) => void; peek: (by: 1 | -1) => Beside | undefined };

/* Between the two while they move. */
const GAP = 12;
const SETTLES = 220;
const COUNTED = 900;

/* What is beside the preview reads where it is from the panel around both. */
function move(panel: HTMLElement, dx: number, how?: "drag" | "settle") {
  if (how) panel.dataset.sliding = how;
  else delete panel.dataset.sliding;
  panel.style.setProperty("--slide", `${dx}px`);
}

/**
 * On a phone a finger moves from one item to the next, as between photos. The preview follows it and the next one comes
 * in beside it. The first and the last give a little and spring back.
 */
export function useSlide(stage: React.RefObject<HTMLElement | null>, bar: React.RefObject<HTMLElement | null>, place: Place | undefined, on: boolean) {
  const [beside, setBeside] = useState<Beside & { by: 1 | -1 }>();
  /* The count shows over the preview for a moment. */
  const [counting, setCounting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const counted = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settling = useRef(false);

  const swipe = useEffectEvent(({ dx, end }: Swipe) => {
    if (!place || !on || settling.current || !dx && !stage.current!.parentElement!.dataset.sliding) return;
    const panel = stage.current!.parentElement!;
    const by = dx < 0 ? 1 : -1;
    const next = dx ? place.peek(by) : undefined;
    const width = stage.current!.offsetWidth;
    clearTimeout(counted.current);
    setCounting(true);
    if (!end) {
      if (next?.name !== beside?.name || (next && beside?.by !== by)) flushSync(() => setBeside(next && { ...next, by }));
      return move(panel, next ? dx : dx / 4, "drag");
    }
    const goes = !!next && Math.sign(end.speed || dx) === Math.sign(dx) && (Math.abs(dx) > width / 3 || Math.abs(end.speed) > 0.35);
    settling.current = true;
    move(panel, goes ? -by * (width + GAP) : 0, "settle");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(
      () => {
        settling.current = false;
        if (goes) place.onStep(by);
        move(panel, 0);
        setBeside(undefined);
        counted.current = setTimeout(() => setCounting(false), COUNTED);
      },
      still ? 0 : SETTLES,
    );
  });

  const active = !!place && on;
  useEffect(() => {
    if (!active) return;
    const [screen, under] = [stage.current!, bar.current!];
    const stops = [watchSwipe(screen, swipe), watchSwipe(under, swipe)];
    /* From inside a frame it comes as a message (live-frames.ts). */
    const framed = (e: Event) => swipe((e as CustomEvent<Swipe>).detail);
    screen.addEventListener("plain:swipe", framed);
    return () => {
      stops.forEach((stop) => stop());
      screen.removeEventListener("plain:swipe", framed);
    };
  }, [active, stage, bar]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(counted.current);
    },
    [],
  );

  return { beside, counting };
}

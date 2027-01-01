"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { CheckIcon } from "@/components/icons/check";
import { SearchIcon } from "@/components/icons/search";
import { useLessMotion, useSeen } from "@/components/site/seen";
import { ComparePhotos } from "@/components/ui/compare-photos";
import { QuietDial } from "@/components/ui/quiet-dial";
import { ResponseBars, type ResponseCheck } from "@/components/ui/response-bars";
import type { Picture } from "@/lib/pro";

import { whenNear } from "./when-near";

/* What moves on the cards of "Start with Plain UI". All of it is only for the eye: the card around it is one link. */

const press = (el: Element | null | undefined, key: string, more?: KeyboardEventInit) => el?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }));

const CHECKS: ResponseCheck[] = Array.from({ length: 32 }, (_, n) => ({
  id: `c${n}`,
  ms: n === 11 ? null : n === 10 ? 612 : n === 12 ? 388 : Math.round(46 + 22 * Math.sin(n * 1.7) + 14 * Math.sin(n * 0.6) + (n % 5) * 5),
  when: `09:${28 + n}`,
}));
const NEXT = [52, 341, 47, 63, 38, 71];

/** Nothing to see yet, and nothing to download. */
const NO_PHOTO = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** Three of our components, and not pictures of them. One after the other they are used, the way a hand would. */
export function LiveParts() {
  const [box, seen] = useSeen<HTMLDivElement>(0.4);
  const still = useLessMotion();
  /* The dial works out its marks by itself, and a server can round the last digit another way. So it is drawn here only. */
  const here = useSyncExternalStore(() => () => {}, () => true, () => false);
  /* The photos are far down the page. From the start they would hold up the first view, which is what someone on a phone waits for. */
  const [near, setNear] = useState(false);
  useEffect(() => whenNear(box.current!, () => setNear(true)), [box]);
  const photo = (name: string) => (near ? `/photos/${name}.webp` : NO_PHOTO);
  const turn = useRef(0);
  const checks = useRef(0);
  useEffect(() => {
    if (!seen || still) return;
    let frame = 0;
    /* The dial turns by a few minutes for each picture on the screen, slow at both ends. */
    const dial = (which: number, key: string, steps: number) => {
      const knob = box.current!.querySelectorAll('[data-slot="quiet-dial"] [role="slider"]')[which];
      const from = performance.now();
      let done = 0;
      const go = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - from) / 1300));
        const to = Math.round(steps * t * t * (3 - 2 * t));
        for (; done < to; done++) press(knob, key);
        if (t < 1) frame = requestAnimationFrame(go);
      };
      frame = requestAnimationFrame(go);
    };
    const slide = (key: string) => {
      const knob = box.current!.querySelector('[data-slot="compare-photos"] [role="slider"]');
      press(knob, key, { shiftKey: true });
      setTimeout(() => press(knob, key, { shiftKey: true }), 90);
    };
    const check = () => box.current!.querySelector<HTMLElement>('[data-slot="response-bars"] button')?.click();
    const steps = [() => slide("ArrowRight"), () => dial(0, "ArrowLeft", 30), check, () => slide("ArrowLeft"), () => dial(1, "ArrowRight", 30), check, () => slide("ArrowLeft"), () => dial(0, "ArrowRight", 30), check, () => slide("ArrowRight"), () => dial(1, "ArrowLeft", 30), check];
    const every = setInterval(() => steps[turn.current++ % steps.length](), 1500);
    return () => {
      clearInterval(every);
      cancelAnimationFrame(frame);
    };
  }, [seen, still, box]);
  /* A press on the check button must not count as one on the link around it. */
  const keep = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div ref={box} inert className="ld-live light" onClick={keep}>
      <div>
        <ComparePhotos before={photo("harbour-dawn-grey")} after={photo("harbour-dawn")} alt="" defaultValue={46} />
      </div>
      <div>
        <div className="ld-live-tile">{here && <QuietDial defaultFrom={22 * 60 + 30} defaultTo={6 * 60 + 30} step={3} onChange={() => undefined} />}</div>
        <ResponseBars name="api.plainui.dev" checks={CHECKS} onCheck={() => ({ id: `n${++checks.current}`, ms: NEXT[checks.current % NEXT.length], when: "Now" })} />
      </div>
    </div>
  );
}

/** Whole pages of our apps in a stack. The one in front leaves, and the next is there. */
export function AppDeck({ apps }: { apps: Picture[] }) {
  const [box, seen] = useSeen<HTMLDivElement>(0.3);
  const still = useLessMotion();
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!seen || still) return;
    const every = setInterval(() => setTurn((n) => n + 1), 3200);
    return () => clearInterval(every);
  }, [seen, still]);
  return (
    <div ref={box} className="ld-apps">
      {apps.map((picture, n) => (
        // eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already
        <img key={picture.src} src={picture.src} srcSet={picture.srcSet} sizes="600px" width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" data-at={(((n - turn) % apps.length) + apps.length) % apps.length} />
      ))}
    </div>
  );
}

/* The places around the middle of three by three, in order. */
const RING = [
  [0, 0],
  [1, 0],
  [2, 0],
  [2, 1],
  [2, 2],
  [1, 2],
  [0, 2],
  [0, 1],
];

/** Blocks that fit together: there is one empty place, and the next one slides into it. */
export function BlockPuzzle({ blocks }: { /** The one in the middle, then the seven around it. */ blocks: Picture[] }) {
  const [box, seen] = useSeen<HTMLDivElement>(0.3);
  const still = useLessMotion();
  /* How many slides there were. Each block moves one place on, one after the other. */
  const [moves, setMoves] = useState(0);
  useEffect(() => {
    if (!seen || still) return;
    const every = setInterval(() => setMoves((n) => n + 1), 1250);
    return () => clearInterval(every);
  }, [seen, still]);
  const around = blocks.length - 1;
  return (
    <div ref={box} className="ld-puzzle">
      {blocks.map((picture, n) => {
        /* The last one is next to the empty place, so it goes first. */
        const at = n === 0 ? undefined : n - 1 + Math.floor((moves + n - 1) / around);
        const [x, y] = at === undefined ? [1, 1] : RING[at % RING.length];
        return (
          <span key={picture.src} style={{ "--x": x, "--y": y } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already */}
            <img src={picture.src} srcSet={picture.srcSet} sizes="260px" width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />
          </span>
        );
      })}
    </div>
  );
}

export type Ask = { ask: string; file: string; found: string; picture: Picture };

/** Someone asks, the agent finds a screen and adds it, and there it is. Each round is another agent. */
export function AgentTalk({ asks, logos }: { asks: Ask[]; logos: React.ReactNode[] }) {
  const [box, seen] = useSeen<HTMLDivElement>(0.4);
  const still = useLessMotion();
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!seen || still) return;
    const next = setTimeout(() => setRound((n) => n + 1), 5400);
    return () => clearTimeout(next);
  }, [seen, still, round]);
  const at = round % asks.length;
  const { ask, file, found } = asks[at];
  const before = round ? (round - 1) % asks.length : undefined;
  return (
    <div ref={box} className="ld-agent" data-wait={(!seen && !round) || undefined}>
      <div key={round} className="ld-agent-words">
        <p style={{ "--letters": ask.length } as React.CSSProperties}>
          <span>{ask}</span>
        </p>
        <ul>
          <li>
            <SearchIcon play="none" /> {found}
          </li>
          <li>
            <CheckIcon play="none" /> {file}
          </li>
        </ul>
      </div>
      <p className="ld-agent-logos">
        {logos.map((logo, n) => (
          <span key={n} data-on={n === round % logos.length || undefined}>
            {logo}
          </span>
        ))}
      </p>
      <div className="ld-agent-phone">
        {asks.map(({ picture }, n) => (
          // eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already
          <img key={picture.src} src={picture.src} srcSet={picture.srcSet} sizes="200px" width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" data-show={n === at ? "now" : n === before ? "before" : undefined} />
        ))}
      </div>
    </div>
  );
}

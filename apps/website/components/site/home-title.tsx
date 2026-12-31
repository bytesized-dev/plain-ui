"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { TITLE_KEY, TITLE_STYLE, titleScript } from "@/lib/title-script";

import { AGENT_LOGOS } from "./brand-icons";
import { EarlyScript } from "./early-script";
import { useTurns } from "./home-swap";

type TitleWord = { word: string; logo: ReactNode };

/* How long the title rests between two changes, in milliseconds. Only one pill changes at a time. */
const REST = 2600;
const GLIDE = { duration: 640, easing: "cubic-bezier(0.5, 0, 0.1, 1)" };

/* The server has no layout to measure, and React says so when it is asked to. */
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* The agents that add code by themselves. VS Code takes our server too, but it is the editor around one. */
const readTurn = () => {
  try {
    return localStorage.getItem(TITLE_KEY);
  } catch {
    return null;
  }
};

const isAgent = ({ id }: { id: string }) => id !== "vscode";

/** The headline of the home page: two lines, each with a pill whose logo and word turn into the next. Only for the eye, so the page says it in one plain sentence too. */
export function HomeTitle({ apps, agents }: { apps: TitleWord[]; agents: { id: string; label: string }[] }) {
  const [ref, turns] = useTurns<HTMLSpanElement>(REST);
  /* Where it was before a reload. Until the browser has said so, the page has all the words, and only the first ones show. */
  const [start, setStart] = useState<number>();
  const turn = (start ?? 0) + turns;
  const now = useRef(0);
  useEffect(() => {
    if (start !== undefined) now.current = turn;
  }, [turn, start]);
  useLayout(() => {
    const saved = Math.floor(Number(readTurn()));
    now.current = saved > 0 && saved < 1e6 ? saved : 0;
    setStart(now.current);
    const save = () => {
      try {
        localStorage.setItem(TITLE_KEY, String(now.current));
      } catch {
        /* Storage is off, so a reload starts at the first words. */
      }
    };
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
    };
  }, []);
  /* The page has the right words itself from here. */
  useLayout(() => {
    if (start !== undefined) document.getElementById(TITLE_STYLE)?.remove();
  }, [start]);
  const names = agents.filter(isAgent).map(({ id, label }) => {
    const Logo = AGENT_LOGOS[id];
    return { word: label, logo: <Logo className="scale-90" /> };
  });
  return (
    <span ref={ref} aria-hidden className="block">
      {/* The first line has to stay the shorter one, whatever the two words are. */}
      <Line name="agent" before="Give" items={names} start={start === undefined ? undefined : Math.floor(start / 2)} turn={Math.floor(turn / 2)} />
      <Line name="app" before="a finished" items={apps} start={start === undefined ? undefined : Math.ceil(start / 2)} turn={Math.ceil(turn / 2)} after="app" />
      <EarlyScript code={titleScript(names.length, apps.length)} />
    </span>
  );
}

/**
 * One line with its pill. The new word has its full width at once, and everything on the line then glides there from
 * where it was. So the line is laid out once for each change, and letters never stop between two pixels.
 */
function Line({ name, before, items, start, turn, after }: { name: "agent" | "app"; before?: string; items: TitleWord[]; /** The turn it began with, which has nothing before it. */ start?: number; turn: number; after?: string }) {
  const line = useRef<HTMLSpanElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const old = useRef<HTMLSpanElement>(null);

  useLayout(() => {
    if (turn === start || !line.current || !pill.current || !back.current || !old.current) return;
    const [from, to] = [old.current.offsetWidth, pill.current.offsetWidth];
    /* Before the pill nothing moves, because the line starts at the side. In a line in the middle it moves by half of the change one way, and what is after the pill by half of it the other. */
    const left = getComputedStyle(line.current).justifyContent !== "center";
    let side = left ? 0 : (to - from) / 2;
    const moves = [...line.current.children].map((part) => {
      const isPill = part === pill.current;
      /* The edge of the pill cuts its words too, so a long one that leaves never lies on the word beside it. */
      const edge = isPill && { clipPath: [`inset(0 ${to - from}px 0 0 round 999px)`, "inset(0 0 0 0 round 999px)"] };
      const move = part.animate({ transform: [`translateX(${side}px)`, "none"], ...edge }, GLIDE);
      if (isPill) side = left ? from - to : (from - to) / 2;
      return move;
    });
    const fill = back.current;
    fill.style.width = `${Math.max(from, to)}px`;
    const done = () => fill.style.removeProperty("width");
    moves[0].onfinish = done;
    return () => {
      moves.forEach((move) => move.cancel());
      done();
    };
  }, [turn, start]);

  const moved = start !== undefined && turn !== start;
  const now = items[turn % items.length];
  const last = moved ? items[(turn - 1) % items.length] : undefined;
  return (
    <span ref={line} className="flex items-center justify-center gap-[0.22em] lg:in-data-start:justify-start whitespace-nowrap not-first:mt-[0.1em]">
      {before && <span>{before}</span>}
      <span ref={pill} className="relative isolate">
        <span ref={back} className="absolute inset-y-0 left-0 -z-1 w-full rounded-full bg-fill" />
        {last && (
          <span key={turn - 1} ref={old} className="home-word absolute top-0 left-0" data-show="old">
            <Word {...last} />
          </span>
        )}
        {start === undefined ? (
          items.map((item, n) => (
            <span key={item.word} className="home-word" /* Not a class: an important one in a layer would win from the early style. */ style={n ? { display: "none" } : undefined} {...{ [`data-title-${name}`]: n }}>
              <Word {...item} />
            </span>
          ))
        ) : (
          <span key={turn} className="home-word" data-show={moved ? "come" : undefined}>
            <Word {...now} letters={moved} />
          </span>
        )}
      </span>
      {after && <span>{after}</span>}
    </span>
  );
}

function Word({ word, logo, letters }: TitleWord & { letters?: boolean }) {
  return (
    <>
      <span className="size-[0.84em] [&>*]:size-full">{logo}</span>
      {/* The letters are apart while they rise, one after the other. */}
      <span className="whitespace-pre">{letters ? [...word].map((letter, n) => <span key={n} style={{ "--n": n } as React.CSSProperties}>{letter}</span>) : word}</span>
    </>
  );
}

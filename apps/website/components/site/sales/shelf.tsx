"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import { PILL } from "@/components/site/filter-row";
import { TITLE } from "@/components/site/landing/look";
import type { Picture } from "@/lib/pro";

export type ShelfSet = { id: string; label: string; count: number; screens: { name: string; title: string; phone: Picture }[] };

const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** The single screens as phones on one long shelf. A kind at the top brings its first phone to the front, and the shelf says which kind is there while someone swipes. */
export function Shelf({ sets, title }: { sets: ShelfSet[]; title: string }) {
  const row = useRef<HTMLUListElement>(null);
  const kinds = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(sets[0].id);
  /* Until when the shelf moves to what someone picked. */
  const goes = useRef(0);
  const firstOf = (id: string) => row.current!.querySelector<HTMLElement>(`[data-set="${id}"]`)!;
  const left = (one: HTMLElement) => one.offsetLeft - parseFloat(getComputedStyle(row.current!).paddingLeft);
  const mark = (id: string) => {
    setOn(id);
    const bar = kinds.current!;
    const one = bar.children[sets.findIndex((set) => set.id === id)] as HTMLElement;
    bar.scrollTo({ left: one.offsetLeft - bar.clientWidth / 2 + one.offsetWidth / 2, behavior: smooth() });
  };
  const go = (id: string, time: number) => {
    goes.current = time + 900;
    mark(id);
    row.current!.scrollTo({ left: left(firstOf(id)), behavior: smooth() });
  };
  const read = (time: number) => {
    if (time < goes.current) return;
    const el = row.current!;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const now = end ? sets.at(-1)! : (sets.findLast((set) => left(firstOf(set.id)) <= el.scrollLeft + 120) ?? sets[0]);
    if (now.id !== on) mark(now.id);
  };
  return (
    <>
      <div className="sl-column">
        <h2 className={TITLE}>{title}</h2>
        <div ref={kinds} role="group" aria-label="Kind of screen" className="mt-6 flex gap-1.5 overflow-x-auto [scrollbar-width:none] max-sm:-mx-4 max-sm:px-4 sm:mt-7 sm:flex-wrap">
          {sets.map((set) => (
            <button key={set.id} type="button" aria-pressed={set.id === on} onClick={(event) => go(set.id, event.timeStamp)} className={PILL}>
              {set.label} <span className="ml-1 font-normal tabular-nums opacity-70">{set.count}</span>
            </button>
          ))}
        </div>
      </div>
      <ul ref={row} role="list" onScroll={(event) => read(event.timeStamp)} className="sl-shelf">
        {sets.flatMap((set) =>
          set.screens.map((screen, n) => (
            <li key={screen.name} data-set={n ? undefined : set.id}>
              <Link href={`/screens/${screen.name}`} aria-label={screen.title} title={screen.title} className="focus-ring">
                {/* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */}
                <img src={screen.phone.src} width={screen.phone.width} height={screen.phone.height} alt="" loading="lazy" decoding="async" draggable={false} />
              </Link>
            </li>
          )),
        )}
      </ul>
    </>
  );
}

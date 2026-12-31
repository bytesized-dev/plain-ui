"use client";

/*
 * A card for every icon that can be used here: the free ones, or all of them once they are unlocked.
 * A press on one picks it: it plays, and the bar at the bottom has it. Each is also a link to its own page,
 * so it can be opened in a new tab.
 */
import { memo, useRef } from "react";

import type { IconVariant } from "@/components/icons/icon";
import { IconLink } from "@/components/docs/icon-link";
import { ICON_STYLE } from "@/lib/icons";

import { NearDrawing } from "./drawings";
import { FIRST, type ListedIcon } from "./types";

export type Section = { /** Names the list to what draws it near the window. A new list has a new name. */ id: string; price: "free" | "unlocked"; icons: ListedIcon[] };

/* The drawings of free icons come by category, when a place that names one comes near. Naming every place would
   make the browser look at hundreds in each frame, so only the first of a category and every few after it do. */
const NAMED = 12;

/* The narrowest a card gets at each size, on a phone and on a wider window, so a card grows with its icon
   and a row holds fewer of them. */
const CARDS: Record<number, [number, number]> = { 16: [54, 74], 20: [57, 78], 24: [60, 84], 32: [66, 92], 40: [72, 102], 48: [80, 112] };
const cardsOf = (size: number) => {
  const [phone, wide] = CARDS[size] ?? CARDS[24];
  return { "--card-s": `${phone}px`, "--card": `${wide}px` } as React.CSSProperties;
};

/** The own address of an icon, in the style that was picked. */
export const pageOf = (name: string, style: IconVariant) => `/icons/${name}${style === ICON_STYLE ? "" : `?style=${style}`}`;

/* The arrow keys go from icon to icon, so nobody has to press Tab a thousand times. Up and down keep to the same place in the row. */
function onArrow(e: React.KeyboardEvent<HTMLElement>) {
  const from = e.target as HTMLElement;
  if (!from.matches("[data-cell]") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-cell]")];
  const at = all.indexOf(from);
  let to: HTMLElement | undefined;
  if (e.key === "ArrowRight") to = all[at + 1];
  else if (e.key === "ArrowLeft") to = all[at - 1];
  else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    const down = e.key === "ArrowDown";
    const here = from.getBoundingClientRect();
    /* The nearest row that way, and in it the icon closest to this one. A row can be in the next group. */
    let row: number | undefined;
    for (let i = at + (down ? 1 : -1); i >= 0 && i < all.length; i += down ? 1 : -1) {
      const box = all[i].getBoundingClientRect();
      if (Math.abs(box.top - here.top) < 2) continue;
      if (row !== undefined && Math.abs(box.top - row) >= 2) break;
      row = box.top;
      if (!to || Math.abs(box.left - here.left) < Math.abs(to.getBoundingClientRect().left - here.left)) to = all[i];
    }
  } else return;
  e.preventDefault();
  to?.focus();
}

/* What the list is called for someone who hears it. Nothing is written over it. */
const NAMES = { free: "Free icons", unlocked: "Icons" };

export function Wall({ sections, style, size, picked, printing, onPick }: {
  sections: readonly Section[];
  style: IconVariant;
  size: number;
  picked: string | undefined;
  printing: boolean;
  onPick: (name: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const wall = useRef<HTMLDivElement>(null);
  return (
    <div ref={wall} data-picks onKeyDown={onArrow}>
      {sections.map((section, n) => {
        /* How many icons stand before this list, to know which are at the top. */
        const before = sections.slice(0, n).reduce((sum, one) => sum + one.icons.length, 0);
        return (
          <section key={section.price} data-price={section.price} aria-label={NAMES[section.price]} className="not-first:mt-12">
            {/* eslint-disable-next-line shadcn/no-inline-styles -- custom properties that hold the size of the cards */}
            <ul style={cardsOf(size)} className="grid grid-cols-[repeat(auto-fill,minmax(var(--card-s),1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(var(--card),1fr))] sm:gap-2.5">
              {section.icons.map((icon, i) => (
                <Card
                  key={icon.name}
                  icon={icon}
                  category={i % NAMED === 0 || section.icons[i - 1].category !== icon.category ? icon.category : undefined}
                  picked={picked === icon.name}
                  group={section.id}
                  i={i}
                  always={printing || before + i < FIRST}
                  style={style}
                  size={size}
                  onPick={onPick}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* Leave the other cards alone on a press so the browser can start the sound right away. */
const Card = memo(function Card({ icon, category, picked, group, i, always, style, size, onPick }: {
  icon: ListedIcon;
  category?: string;
  picked: boolean;
  group: string;
  i: number;
  always: boolean;
  style: IconVariant;
  size: number;
  onPick: (name: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <li data-item={icon.name} data-icon-category={category} className="relative">
      <IconLink
        data-cell=""
        href={pageOf(icon.name, style)}
        aria-current={picked ? "true" : undefined}
        onClick={(e) => onPick(icon.name, e)}
        className="group/cell flex aspect-square w-full scroll-mt-32 scroll-mb-32 items-center justify-center rounded-2xl border border-transparent bg-fill/50 text-ink focus-ring aria-[current]:border-brand aria-[current]:bg-fill lg:scroll-mt-24"
      >
        <NearDrawing group={group} at={i} always={always} name={icon.name} variant={style} size={size} play="hover" data-sound={icon.sound} />
        {/* The name of the link, which shows for the mouse and the keyboard. */}
        <span className="pointer-events-none absolute -bottom-2 left-1/2 z-2 -translate-x-1/2 rounded-pill bg-ink px-2 py-0.5 text-[11.5px] whitespace-nowrap text-page opacity-0 transition-opacity duration-(--motion-fast) group-hover/cell:opacity-100 group-focus-visible/cell:opacity-100">{icon.title}</span>
      </IconLink>
    </li>
  );
});

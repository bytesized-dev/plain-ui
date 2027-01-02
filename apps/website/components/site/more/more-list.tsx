"use client";

import { useEffect, useId, useMemo, useState } from "react";

import type { LibraryCard } from "@/lib/latest";
import { itemOf } from "@/lib/list-item";
import type { About } from "@/lib/more";
import type { ProductLogo } from "@/lib/product-logos";
import { useMore } from "@/lib/use-more";

import { GALLERY } from "../frame";
import { ItemCards, offered } from "../item/item-cards";
import { useKeptPlace } from "../keep-place";
import { useLateFilms } from "../late-films";
import { LibraryCardItem, cardPlaceholders } from "../library-card";
import { MoreOnScroll } from "../more-on-scroll";

/** How many come at a time. It is whole rows, whatever fits in one. */
const STEP = 24;

/* How far each list had grown, by the address of what it is under. Going back to it finds the same place. */
const grown = new Map<string, number>();

export type MoreListProps = {
  /** The address of what is open. */
  href: string;
  kind: string;
  /** What is known about it, when it is not a screen or a block of the lists. */
  about?: About;
  /** Cards that come first and with the page, such as the other products. */
  first?: { card: LibraryCard; logo?: ProductLogo }[];
  /** It is in a view over a list. That view opens a card in its own place, so there is never one over the other. */
  within?: boolean;
  /** Something of it opened over the page, or closed again. */
  onOpen?: (open: boolean) => void;
};

/**
 * "More like this": what the page of a product, a screen or a block goes on with. The closest come first (lib/more.ts), and more
 * are there before someone gets to the end, until everything was shown once.
 */
export default function MoreList({ href, kind, about, first = [], within, onOpen }: MoreListProps) {
  const id = useId();
  const { cards, homes, failed, want } = useMore({ href, kind, about });
  const [count, setCount] = useState(() => grown.get(href) ?? STEP);
  useEffect(() => {
    grown.set(href, count);
    /* It had grown before a reload, so the rest has to come for the page to be as long as it was. */
    if (count > STEP) want();
  }, [href, count, want]);
  useKeptPlace(cards ? count : 0, (kept) => kept && (setCount(kept), want()), within, href);
  const films = useLateFilms(true, true);

  const shown = useMemo(() => cards?.slice(0, count) ?? [], [cards, count]);
  const items = useMemo(() => shown.flatMap((card) => itemOf(card) ?? []), [shown]);
  useEffect(() => {
    for (const card of shown) offered.set(card.href, itemOf(card)!);
  }, [shown]);

  const list = (
    <ul role="list" className={GALLERY}>
      {first.map(({ card, logo }) => (
        <LibraryCardItem key={card.href} card={card} logo={logo} Film={films.Film} />
      ))}
      {shown.map((card) => {
        const home = homes?.[card.about.home];
        return <LibraryCardItem key={card.href} card={card} late logo={home?.logo} meta={home?.label} Film={films.Film} />;
      })}
    </ul>
  );
  const end = first.length + shown.length;
  return (
    <section aria-labelledby={id} data-item-around data-recommended className="@container [overflow-anchor:none]">
      <div className="mb-5 flex h-9 items-center justify-between gap-4 sm:mb-6">
        <h2 id={id} className="text-[22px] font-medium tracking-[-0.025em]">
          More like this
        </h2>
        {films.end}
      </div>
      {within ? (
        list
      ) : (
        <ItemCards items={items} steps={false} onOpen={onOpen}>
          {list}
        </ItemCards>
      )}
      <MoreOnScroll
        ahead
        shown={end}
        total={cards ? first.length + cards.length : Infinity}
        ready={!!cards}
        failed={failed}
        onWant={want}
        onMore={() => setCount((now) => now + STEP)}
        grid={GALLERY}
        skeletons={cardPlaceholders(kind === "block", 3)}
        className={end ? "mt-7 sm:mt-9" : undefined}
      />
    </section>
  );
}

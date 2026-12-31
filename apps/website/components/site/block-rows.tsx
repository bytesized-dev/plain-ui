"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { LibraryCard } from "@/lib/latest";

import { GALLERY } from "./frame";
import { ItemCards } from "./item/item-cards";
import { LibraryCardItem, nameOf } from "./library-card";
import { type ListGroups, useListed } from "./listed";
import { HEADING_LINK, ListHeading } from "./list-heading";
import { useColumns } from "./use-columns";

/* The ones that can be read at the size of a card come first in a row, before a bar as wide as a page. */
const isEasy = ({ pictures }: LibraryCard) => !!pictures?.light && pictures.light.width <= 800 && pictures.light.height >= 260;
const easyFirst = (cards: LibraryCard[]) => [...cards.filter(isEasy), ...cards.filter((card) => !isEasy(card))];

/** The blocks by their product: a row of a few for each, with the way to all of them. Only /blocks hands it to its list, so no other list loads it. */
export function BlockRows({ groups }: { groups: ListGroups }) {
  const { cards: listed, visited } = useListed();
  const [box, columns] = useColumns<HTMLDivElement>(usePathname() === "/blocks");
  const rows = groups
    .map((group) => ({ group, all: listed.filter(({ href }) => href.startsWith(`/products/${group.id}/`)) }))
    .filter(({ all }) => all.length)
    .map(({ group, all }) => ({ group, name: group.title.replace(/ blocks$/, ""), count: all.length, cards: easyFirst(all).slice(0, columns === 2 ? 4 : 3) }));
  return (
    <div ref={box}>
      <ItemCards kind="part" visited={visited} items={rows.flatMap(({ cards }) => cards).map((card) => ({ name: nameOf(card)!, title: card.title, pro: card.pro, of: "block" as const, size: card.pictures?.light }))}>
        {rows.map(({ group, name, count, cards }, row) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`} className={row ? "mt-12" : undefined}>
            <ListHeading id={`group-${group.id}`} title={name} count={count} logo={group.logo}>
              <Link href={group.href} className={HEADING_LINK}>
                See all<span className="sr-only"> blocks of the {name}</span>
              </Link>
            </ListHeading>
            <ul role="list" className={GALLERY}>
              {cards.map((card, n) => (
                <LibraryCardItem key={card.href} card={card} eager={row === 0 && n < 3} logo={group.logo} />
              ))}
            </ul>
          </section>
        ))}
      </ItemCards>
    </div>
  );
}

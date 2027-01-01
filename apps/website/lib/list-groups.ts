import { cardFilm } from "@/lib/card-films";
import { PRO_PRODUCTS, PRO_SETS, SCREEN_KINDS, partsOfKind, picturesOf } from "@/lib/pro";
import { SCREENS } from "@/lib/screens";
import { cardShots, phoneShot } from "@/lib/shots";

import { blockCards, latestCards, type LibraryCard } from "./latest";
import type { ProductLogo } from "./product-logos";
import { PRODUCT_CARDS, SHOWCASE } from "./showcase";

/*
 * What the pages of the screens and the blocks list, a group for each line of the menu. The free screens
 * come before the ones of Pro, and every block is part of a whole product.
 */
export type ListGroup = {
  id: string;
  /** Its name in the menu, and what the entries of the search say they are from. */
  label: string;
  from: string;
  /** The title of its page. */
  title: string;
  text: string;
  /** The page with only this group. */
  href: string;
  /** All of it comes with Plain Pro. */
  pro: boolean;
  /** Some of it is free and some comes with Plain Pro. */
  mixed?: boolean;
  /** Of the product it is. */
  logo?: ProductLogo;
  cards: LibraryCard[];
};

/** A short name for a title, where the label of a group doesn't read well before "screens". */
const SHORT: Record<string, string> = { billing: "Billing", applications: "Application", studio: "AI studio", console: "Developer console" };

/** What is in it, such as "16 screens, 2 of them free." */
const amount = (all: number, free: number) => (free === all ? `${all} free screens.` : free ? `${all} screens, ${free} of them free.` : `${all} screens with Pro.`);

export const screenGroups = (): ListGroup[] =>
  SCREEN_KINDS.map(({ id, label, text }) => {
    const free = SCREENS.filter((s) => s.category === id).map((s): LibraryCard => ({ kind: "screen", title: s.title, href: `/screens/${s.name}`, pro: false, mode: s.mode, pictures: { ...cardShots(s.name, s), phone: phoneShot(s.name, s.mode) }, film: cardFilm(s.name) }));
    const paid = (PRO_SETS.find((set) => set.id === id)?.screens ?? []).map((s): LibraryCard => ({ kind: "screen", title: s.title, href: `/screens/${s.name}`, pro: true, mode: s.mode, pictures: picturesOf(s.name), film: cardFilm(s.name) }));
    const cards = [...free, ...paid];
    return { id, label, from: label, title: `${SHORT[id] ?? label} screens`, text: `${text} ${amount(cards.length, free.length)}`, href: `/screens/${id}`, pro: !free.length, mixed: !!free.length && !!paid.length, cards };
  });

export const blockGroups = (): ListGroup[] =>
  PRODUCT_CARDS.map(({ slug, logo }) => {
    const product = PRO_PRODUCTS.find((one) => one.slug === slug)!;
    const cards = partsOfKind(product, "block").map((part): LibraryCard => ({ kind: "block", title: part.title, href: `/products/${product.slug}/${part.slug}`, pro: !product.free, pictures: picturesOf(part.name), live: `/view/${part.name}`, film: cardFilm(part.name) }));
    return {
      id: product.slug,
      label: product.title.replace(/ app$/, ""),
      from: product.title,
      title: `${product.title} blocks`,
      text: `${cards.length} parts of one app, in the same look, ${product.free ? "free" : "with Pro"}.`,
      href: `/blocks/${product.slug}`,
      pro: !product.free,
      logo,
      cards,
    };
  });

const listed = (groups: ListGroup[]) => groups.flatMap(({ id, from, cards }) => cards.map((card) => ({ ...card, group: id, from })));

const productsByDate = (groups: ListGroup[]) => groups.toSorted((a, b) => Date.parse(SHOWCASE[b.id].added) - Date.parse(SHOWCASE[a.id].added));

/** Every card of a list, the newest first and no two of a group side by side. */
export const mixed = (kind: "screen" | "block", groups: ListGroup[]) => (kind === "screen" ? latestCards(listed(groups)) : blockCards(listed(productsByDate(groups))));

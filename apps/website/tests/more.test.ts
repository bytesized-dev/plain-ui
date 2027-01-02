import { gzipSync } from "node:zlib";
import { expect, test } from "vitest";

import { library } from "@/lib/library";
import { itemOf } from "@/lib/list-item";
import { WEIGHTS, moreLike, type Open } from "@/lib/more";
import { moreFile, openPiece, openProduct } from "@/lib/more-data";
import { PRO_PRODUCTS, findProduct, piecesOf } from "@/lib/pro";

const FILE = moreFile(library());
const cardAt = (href: string) => FILE.cards.find((card) => card.href === href)!;
const openAt = (href: string): Open => ({ href, kind: cardAt(href).kind, about: cardAt(href).about });
const first = (open: Open, count = 12) => moreLike(FILE.cards, open).slice(0, count);

test("the list has every screen and block once, and never the open one", () => {
  for (const { href } of FILE.cards.filter((_, at) => at % 150 === 0)) {
    const all = moreLike(FILE.cards, openAt(href)).map((card) => card.href);
    expect(new Set(all).size, href).toBe(FILE.cards.length - 1);
    expect(all.length, href).toBe(FILE.cards.length - 1);
    expect(all, href).not.toContain(href);
  }
  /* Each of them opens in place. */
  expect(FILE.cards.every(itemOf)).toBe(true);
});

test("the same one always has the same order", () => {
  const open = openAt("/screens/mirror-booking-screen");
  expect(moreLike(moreFile(library()).cards, open)).toEqual(moreLike(FILE.cards, open));
});

test("what does the same comes first", () => {
  expect(first(openAt("/screens/pill-auth-screen")).every(({ about }) => about.does.includes("sign in"))).toBe(true);
  expect(first(openAt("/screens/mirror-booking-screen"), 4).every(({ about }) => about.does.includes("booking"))).toBe(true);
  expect(first(openAt("/products/payments-app/transfers"), 8).every(({ about }) => about.does.some((one) => one === "payments" || one === "money"))).toBe(true);
  expect(first(openProduct("ai-assistant-app"), 2).every(({ about }) => about.does.includes("ai"))).toBe(true);
});

test("no product takes over, and a screen never stands alone on a phone", () => {
  for (const { href } of FILE.cards.filter((_, at) => at % 90 === 0)) {
    const list = first(openAt(href), 60);
    let row = 1;
    let pages = 0;
    for (const [at, card] of list.entries()) {
      row = card.about.home === list[at - 1]?.about.home ? row + 1 : 1;
      /* A fourth one can only be there to fill the row of a phone. */
      expect(row, `${href} at ${at}`).toBeLessThanOrEqual(4);
      if (card.pictures?.phone) pages++;
      else {
        expect(pages % 2, `${href} at ${at}`).toBe(0);
        pages = 0;
      }
    }
  }
});

test("what something costs is not in the points, and nothing secret is in the file", () => {
  expect(Object.keys(WEIGHTS).sort()).toEqual(["areas", "does", "home", "kind", "look", "words"]);
  const open = openAt("/screens/till-checkout-screen");
  const turned = FILE.cards.map((card) => ({ ...card, pro: !card.pro }));
  expect(moreLike(turned, open).map(({ href }) => href)).toEqual(moreLike(FILE.cards, open).map(({ href }) => href));
  const known = new Set(["kind", "title", "href", "pro", "mode", "pictures", "thumb", "live", "film", "about"]);
  for (const card of FILE.cards) expect(Object.keys(card).filter((key) => !known.has(key)), card.href).toEqual([]);
});

test("each product and each of its parts has something to go by", () => {
  for (const { slug } of PRO_PRODUCTS) {
    expect(openProduct(slug).about.does.length, slug).toBeGreaterThan(1);
    for (const piece of piecesOf(findProduct(slug)!)) expect(openPiece(slug, piece).about.words.length, piece.slug).toBeGreaterThan(0);
  }
});

test("the file stays small enough for a phone", () => {
  expect(gzipSync(JSON.stringify(FILE)).length / 1000).toBeLessThan(100);
});

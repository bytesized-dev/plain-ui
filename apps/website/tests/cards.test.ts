import { expect, test } from "vitest";

import { CARDS_IN_FILE, cardFiles } from "@/lib/cards";
import { blockCards, latestCards } from "@/lib/latest";
import { library, type Entry } from "@/lib/library";
import { itemOf } from "@/lib/list-item";

/** The cards of a list, put together from its files. */
function joined(files: ReturnType<typeof cardFiles>, list: string) {
  const cards = [];
  for (let at = 0; files.has(`${list}-${at}`); at++) cards.push(...files.get(`${list}-${at}`)!.cards);
  return cards;
}

test("the files of a list hold every card once and in order", () => {
  const entries = library();
  const files = cardFiles(entries);
  expect(joined(files, "latest-all")).toEqual(latestCards(entries));
  expect(joined(files, "block-all")).toEqual(blockCards(entries));
  expect(joined(files, "block-pro")).toEqual(blockCards(entries).filter((card) => card.pro));
  expect(joined(files, "screen-free")).toEqual(latestCards(entries).filter((card) => card.kind === "screen" && !card.pro));
  for (const [name, { total, cards }] of files) {
    expect(cards.length, name).toBeLessThanOrEqual(CARDS_IN_FILE);
    expect(total, name).toBe(joined(files, name.replace(/-\d+$/, "")).length);
  }
});

test("everything but a whole product opens in place, under a name of its own", () => {
  const entries = library();
  const files = cardFiles(entries);
  expect(files.get("product-all-0")!.opens).toBe(0);
  for (const list of ["latest-all", "screen-all", "block-all"]) {
    const cards = joined(files, list);
    expect(files.get(`${list}-0`)!.opens, list).toBe(cards.filter(({ kind }) => kind !== "product").length);
    expect(cards.length, list).toBeGreaterThan(0);
  }
  /* What someone saved is a list of all kinds, and a card is found by its name there. */
  const all = entries.flatMap((entry) => (itemOf(entry) ? [{ href: entry.href, item: itemOf(entry)! }] : []));
  expect(new Set(all.map(({ item }) => item.name)).size).toBe(all.length);
  for (const { href, item } of all) expect(item.kind === "part" ? `/products/${item.name}` : `/${item.kind}s/${item.name}`).toBe(href);
});

test("an empty list says so, and thousands stay in small files", () => {
  const product = library().find((entry) => entry.kind === "product")!;
  const many: Entry[] = Array.from({ length: 5000 }, (_, n) => ({ ...product, href: `/products/${n}` }));
  const files = cardFiles(many);
  expect(files.get("product-free-0")).toEqual({ total: 0, opens: 0, cards: [] });
  expect(joined(files, "product-all")).toHaveLength(5000);
  /* Cloudflare takes 20,000 files. */
  expect(files.size).toBeLessThan(500);
  for (const file of files.values()) expect(JSON.stringify(file).length).toBeLessThan(60_000);
});

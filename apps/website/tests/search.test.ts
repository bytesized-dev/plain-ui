/* The site search: what it finds, the pictures it shows, and what it keeps. */
import { readFileSync, readdirSync } from "node:fs";

import { expect, test } from "vitest";

import { SEARCH_ALL } from "@/components/site/search-scopes";
import { docsPages, docsSearch } from "@/lib/docs-search";
import { DOCS_SECTIONS, find, grouped, passage } from "@/lib/find";
import { ICONS, searchIcons } from "@/lib/icons";
import { ALIASES, searchKit } from "@/lib/kit-search";
import { shapesOfIcons } from "@/lib/icon-shapes";
import { library } from "@/lib/library";
import { DOCS_START, START } from "@/lib/search-start";
import { thumbFile } from "@/lib/thumbs";

const entries = library();
const titles = (query: string) => find(entries, query).hits.map((hit) => hit.entry.title);

test("a name finds the thing first, also when only its start is typed", () => {
  for (const [query, title] of [["date pick", "Date picker"], ["Button", "Button"], ["pill", "Pill auth"], ["codeblock", "Code block"], ["ai assistant", "AI assistant app"], ["dark mode", "Dark mode"]]) expect(titles(query)[0], query).toBe(title);
});

test("other names for a thing find it", () => {
  /* Two products have a screen that is called Log in, and those come first. */
  for (const [query, title] of [["modal", "Dialog"], ["snackbar", "Toast"], ["login", "Pill auth"], ["padlock", "Lock"]]) expect(titles(query).slice(0, 5), query).toContain(title);
});

test("the icons put the plain one before its variants", () => {
  for (const icon of ICONS.filter((i) => !i.name.includes("-"))) expect(searchIcons(icon.name)[0].name, icon.name).toBe(icon.name);
  expect(searchIcons("padlock")[0].name).toBe("lock");
});

test("what someone needs finds the screen with that state, and opens it there", () => {
  const { hits } = find(entries, "payment failed");
  expect(hits[0].view?.label).toBe("Payment failed");
  /* The name of a screen and then a state in it. */
  expect(find(entries, "popup membership payment failed").hits[0]).toMatchObject({ entry: { title: "Popup membership" }, view: { label: "Payment failed" } });
  /* It is not called that in every screen. */
  expect(find(entries, "my card was declined").hits.some((hit) => /declined|refused/i.test(hit.view?.label ?? ""))).toBe(true);
  expect(find(entries, "I need a page to book a hotel").hits[0].entry.from).toBe("Booking");
});

test("the kind of thing beside a name picks it, and a kind alone finds the page with all of them", () => {
  for (const [query, href] of [["bell icon", "/icons/bell"], ["dialog component", "/components/dialog"], ["code block", "/components/code-block"], ["icons", "/icons"], ["all icons", "/icons"], ["products", "/products"], ["gradients", "/gradients"], ["skills", "/skills"], ["kill slop", "/skills/design-review"], ["blocks", "/blocks"]]) {
    const { hits, loose } = find(entries, query);
    expect(hits[0].entry.href, query).toBe(href);
    expect(loose, query).toBe(false);
  }
  expect(find(entries, "calendar block").hits[0].entry.kind).toBe("block");
});

test("a typing mistake is read as the nearest word, and the search says which", () => {
  for (const [typed, meant] of [["calnedar", "calendar"], ["chekout", "checkout"], ["dashbord", "dashboard"], ["buton", "button"], ["btn", "button"]]) expect(find(entries, typed).fixed, typed).toBe(meant);
  expect(find(entries, "calendar").fixed).toBeUndefined();
});

test("with nothing to show it offers near words that do find something", () => {
  expect(find(entries, "").hits).toEqual([]);
  expect(find(entries, "?!").hits).toEqual([]);
  /* Nothing is near enough to offer. */
  expect(find(entries, "zzyzx")).toEqual({ hits: [], ideas: [] });
  const { hits, ideas } = find(entries, "breadstick");
  expect(hits).toEqual([]);
  expect(ideas).toContain("breadcrumb");
  for (const idea of ideas!) expect(titles(idea).length, idea).toBeGreaterThan(0);
  /* Words that never go together still give the ones that have some of them. */
  expect(find(entries, "zebra calendar").loose).toBe(true);
});

test("the group with the best match comes first", () => {
  expect(grouped(find(entries, "date picker").hits)[0].id).toBe("components");
  expect(grouped(find(entries, "loan").hits)[0].id).toBe("screens");
});

test("everything in the search has its small picture, and no picture is left over", () => {
  const wanted = new Set(
    entries.flatMap(({ thumb, views }) => [thumb, ...(views ?? []).map((view) => view.thumb)]).flatMap((thumb) => (thumb ? (thumb.mode ? [thumb.mode] : (["light", "dark"] as const)).map((mode) => thumbFile(thumb.name, mode)) : [])),
  );
  expect(readdirSync("public/thumbs").map((file) => `/thumbs/${file}`).sort(), "Run pnpm search:pictures with the site running").toEqual([...wanted].sort());
  for (const file of wanted) expect(readFileSync(`public${file}`).length, file).toBeLessThan(40_000);
  const shapesOfIcon = shapesOfIcons();
  for (const entry of entries) if (entry.kind !== "doc" && entry.kind !== "design") expect(entry.thumb ?? entry.sheet ?? shapesOfIcon[entry.href], entry.href).toBeTruthy();
});

test("the drawings of the free icons come after the words, and every icon has its words", () => {
  const shapes = shapesOfIcons();
  const icons = entries.filter((entry) => entry.kind === "icon");
  expect(Object.keys(shapes)).toEqual(icons.filter((entry) => !entry.pro).map((entry) => entry.href));
  /* Every icon has its words in the first list, so a search never has to say "nothing fits" and take it back. */
  for (const { title, words } of icons) expect(title && words).toBeTruthy();
});

test("everything has an address of its own, and what the search starts with is there", () => {
  const all = entries.map((entry) => entry.href);
  expect(new Set(all).size).toBe(all.length);
  for (const href of START.hrefs) expect(all).toContain(href);
});

test("every word the search suggests finds what it says, as it is typed", () => {
  for (const word of SEARCH_ALL.words) {
    const { hits, fixed, loose } = find(entries, word);
    expect(hits.length, word).toBeGreaterThan(2);
    expect(fixed, word).toBeUndefined();
    expect(loose, word).toBe(false);
  }
});

test("every other name in the search leads to a part that is still there", () => {
  for (const [word, names] of Object.entries(ALIASES)) {
    const found = searchKit(word, 100).map((hit) => hit.name);
    for (const name of names) expect(found, `${word} finds ${name}`).toContain(name);
  }
});

const docs = docsSearch();
const inDocs = (query: string) => find(docs, query, true).hits;

test("the search of the docs has only pages, their headings and the components", () => {
  expect(new Set(docs.map((entry) => entry.kind))).toEqual(new Set(["doc", "design", "component"]));
  const all = docs.map((entry) => entry.href);
  expect(new Set(all).size).toBe(all.length);
  for (const href of DOCS_START.hrefs) expect(all).toContain(href);
});

test("a page of the docs is found by its name, and a heading by what it says", () => {
  for (const [query, href] of [["dark mode", "/docs/dark-mode"], ["theming", "/docs/theming"], ["your accent", "/docs/theming#accent"], ["monorepo", "/docs/installation#other-setups"], ["license key", "/docs/pro#license"], ["shadow", "/design-system/colour#shadows"]]) expect(inDocs(query)[0].entry.href, query).toBe(href);
  /* Words that are only in the text, also before the last one is whole. */
  expect(inDocs("flash").map((hit) => hit.entry.href)).toContain("/docs/dark-mode#saved");
  expect(inDocs("flas").map((hit) => hit.entry.href)).toContain("/docs/dark-mode#saved");
  expect(inDocs("dark mode").length).toBeGreaterThan(8);
});

test("a client of the MCP server leads to the part of the page that has its tab", () => {
  expect(inDocs("codex").map((hit) => hit.entry.href)).toContain("/docs/mcp#connect");
  expect(docs.map((entry) => entry.href)).not.toContain("/docs/mcp#codex");
});

test("the components stay under the pages in the search of the docs", () => {
  expect(grouped(inDocs("dialog"), DOCS_SECTIONS, "components").at(-1)!.id).toBe("components");
  expect(inDocs("button")[0].entry.href).toBe("/components/button");
  expect(grouped(inDocs("button"), DOCS_SECTIONS, "components").map((group) => group.id)).toContain("guides");
});

test("a result of the docs shows the line that has the words", () => {
  const { entry } = inDocs("flash").find((hit) => hit.entry.href === "/docs/dark-mode#saved")!;
  const shown = passage(entry, "flash");
  expect(shown.filter((part) => part.hit).map((part) => part.text)).toEqual(["flashes"]);
  expect(shown.map((part) => part.text).join("")).toContain("flashes light on every load");
  expect(passage({ ...entry, body: [] }, "flash")).toEqual([]);
});

test("the pages of the docs leave the best match of the whole site where it was", () => {
  const pages = docsPages();
  const known = new Set(pages.map((entry) => entry.href));
  const whole = [...entries.filter((entry) => !known.has(entry.href)), ...pages];
  for (const query of ["date pick", "Button", "pill", "ai assistant", "dark mode", "payment failed", "calnedar", "btn", "icons", "skills", "checkout", "sign in"]) expect(find(whole, query).hits[0].entry.href, query).toBe(find(entries, query).hits[0].entry.href);
  /* A page that says both words in passing leaves the screens that have one of them. */
  for (const query of ["login server", "team install"]) expect(find(whole, query).hits.some((hit) => hit.entry.kind === "screen"), query).toBe(true);
  expect(find(whole, "monorepo").hits[0].entry.href).toBe("/docs/installation#other-setups");
});

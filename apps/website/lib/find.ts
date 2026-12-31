import type { IconCategory } from "@/lib/icons";
import type { Entry, EntryView, Kind } from "@/lib/library";

/*
 * The search of the site. It runs in the browser, on the list of lib/library.ts.
 *
 * Someone can ask for a name ("date picker"), for what other people call it
 * ("modal"), or for what they need ("payment failed"). A word with a typing
 * mistake is read as the nearest word there is.
 */
export type SectionId = "products" | "screens" | "blocks" | "components" | "icons" | "docs" | "guides" | "design" | IconCategory;
export type Section = { id: SectionId; label: string; /** "3 blocks" */ noun: string; kinds: Kind[]; /** For a filter that is not about the kind, such as a category of icons. */ has?: (entry: Entry) => boolean };
/** How the results are grouped, in the order of a tie. */
export const SECTIONS: Section[] = [
  { id: "products", label: "Products", noun: "products and flows", kinds: ["product", "flow"] },
  { id: "screens", label: "Screens", noun: "screens", kinds: ["set", "screen"] },
  { id: "blocks", label: "Blocks", noun: "blocks", kinds: ["block"] },
  { id: "components", label: "Components", noun: "components", kinds: ["component"] },
  { id: "icons", label: "Icons", noun: "icons", kinds: ["icon"] },
  { id: "docs", label: "Docs", noun: "docs", kinds: ["doc", "design"] },
];
/** The groups of the search of the docs. */
export const DOCS_SECTIONS: Section[] = [
  { id: "guides", label: "Guides", noun: "guides", kinds: ["doc"] },
  { id: "design", label: "Design system", noun: "design system pages", kinds: ["design"] },
  { id: "components", label: "Components", noun: "components", kinds: ["component"] },
];
export const sectionOf = (kind: Kind, sections = SECTIONS) => sections.find((section) => section.kinds.includes(kind))!.id;

export type Hit = { entry: Entry; score: number; /** The step, page or state that was asked for. */ view?: EntryView; /** It fits only by what a page of the docs says. */ read?: boolean };
export type Found = {
  /** Best first. */
  hits: Hit[];
  /** What was searched, when a word had a typing mistake. */
  fixed?: string;
  /** Nothing has all of the words. These have some of them. */
  loose?: boolean;
  /** Words to try, when there is nothing at all. */
  ideas?: string[];
};

const plain = (text: string) => text.toLowerCase().replaceAll("colour", "color").replaceAll(/['’]/g, "");
export const wordsOf = (text: string) => plain(text).split(/[^a-z0-9]+/).filter(Boolean);
/* "Payments" is "payment". */
export const single = (word: string) => (word.length > 4 && word.endsWith("ies") ? `${word.slice(0, -3)}y` : word.length > 3 && /[^s]s$/.test(word) ? word.slice(0, -1) : word);

/* "in" is a word of its own in "sign in", not the start of "insurance". */
const WHOLE = new Set(["in", "up", "on", "to", "an", "of"]);
/* These say nothing about what is wanted, when there are other words. */
const FILLER = new Set("a all an and are as at be by can do does for from got had has have how i is it me my need of on or our out some that the their this to ui want was we were when where with you your page screen screens".split(" "));
/* "bell icon" says what kind of thing is wanted. */
const KINDS: Record<string, SectionId> = Object.fromEntries(SECTIONS.flatMap(({ id }) => [[id, id], [id.slice(0, -1), id]]));
/* Two words for one thing. */
const SAME = [
  ["failed", "declined", "refused", "error"],
  ["login", "signin"],
  ["signup", "register"],
  ["delete", "remove"],
  ["cancel", "unsubscribe", "leave"],
  ["pay", "payment", "checkout"],
  ["photo", "picture", "image"],
  ["empty", "nothing"],
];
const SAME_AS = new Map<string, string[]>();
for (const group of SAME) for (const word of group) SAME_AS.set(word, [...(SAME_AS.get(word) ?? []), ...group.filter((other) => other !== word)]);

/** How well a word fits the one that was asked for, from 0 to 1. */
function fit(word: string, asked: string) {
  if (word === asked) return 1;
  if (WHOLE.has(asked)) return 0;
  if (single(word) === single(asked)) return 0.95;
  return word.startsWith(asked) ? 0.75 : 0;
}
const best = (words: string[], asked: string) => words.reduce((top, word) => Math.max(top, fit(word, asked)), 0);
const bestOf = (words: string[], asked: string) => Math.max(best(words, asked), ...(SAME_AS.get(asked) ?? []).map((other) => (words.includes(other) ? 0.6 : 0)));

type Ready = { entry: Entry; title: string[]; names: { words: string[]; place: number }[]; words: string[]; views: { view: EntryView; words: string[] }[]; from: string[]; text: string[]; /** The words of a page of the docs, and the same in their order. */ body: Set<string>; said: string };
type Index = { all: Ready[]; /** Every word there is, and how often titles have it. */ words: Map<string, number> };

const made = new WeakMap<Entry[], Index>();
/** Reads what is not read yet of a list, all of it or only the next `most` entries. */
function indexOf(entries: Entry[], most = Infinity): Index {
  const index: Index = made.get(entries) ?? { all: [], words: new Map() };
  made.set(entries, index);
  const { all, words } = index;
  const add = (list: string[]) => {
    for (const word of list) if (!words.has(word)) words.set(word, 0);
    return list;
  };
  const start = all.length;
  for (const entry of entries.slice(start, start + most)) {
    const title = wordsOf(entry.title);
    const body = add(wordsOf(entry.body?.join(" ") ?? ""));
    all.push({
      entry,
      title,
      words: add(wordsOf(entry.words)),
      names: (entry.names ?? []).map(([name, place]) => ({ words: add(wordsOf(name)), place })),
      views: (entry.views ?? []).map((view) => ({ view, words: add(wordsOf(view.label)) })),
      from: add(wordsOf(entry.from)),
      text: add(wordsOf(entry.text)),
      body: new Set(body),
      said: body.length ? ` ${body.join(" ")} ` : "",
    });
    for (const word of title) words.set(word, (words.get(word) ?? 0) + 1);
  }
  return index;
}

/**
 * Reads a list before anyone types, a few entries at a time so nothing waits for it. Without this the first letter
 * waits for all of them. A search that comes earlier reads the rest at once, so it always has every result.
 * Answers how to stop it.
 */
export function readAhead(entries: Entry[]) {
  let timer: ReturnType<typeof setTimeout>;
  const next = () => {
    if (indexOf(entries, 200).all.length < entries.length) timer = setTimeout(next, 4);
  };
  timer = setTimeout(next, 4);
  return () => clearTimeout(timer);
}

/* A component of a product often has the name of one of the kit, and the one of the kit comes first. */
const KIND: Record<Kind, number> = { product: 3, set: 2.5, flow: 2, screen: 1.5, block: 1, component: 1, doc: 0, design: 0, icon: -2 };
const starts = (words: string[], asked: string[]) => asked.every((word, at) => (at < asked.length - 1 ? words[at] === word : words[at]?.startsWith(word)));

/** A page of the docs is found by any word in it. While a word is typed, its start is enough. */
function inBody(body: Set<string>, asked: string) {
  if (!body.size) return 0;
  if (body.has(asked)) return 3;
  let found = 0;
  for (const word of body) {
    if (single(word) === single(asked)) return 3;
    if (asked.length > 2 && word.startsWith(asked)) found = 1.5;
  }
  return found;
}

/** `need` is how many of the words have to fit. */
function rate(one: Ready, asked: string[], typed: string[], need: number): Hit | null {
  let score = 0;
  let fits = 0;
  let named = 0;
  /* "codeblock" is "code block". */
  const joined = typed.join("").length > 3 && !starts(one.title, typed) && one.title.join("").startsWith(typed.join(""));
  for (const word of joined ? [] : asked) {
    /* The start of a word in a sentence is chance. */
    const said = one.text.some((other) => single(other) === single(word)) ? 2 : 0;
    const top = Math.max(
      best(one.title, word) * 10,
      ...one.names.map((name) => best(name.words, word) * 6),
      best(one.words, word) * 5,
      ...one.views.map((view) => bestOf(view.words, word) * 5),
      best(one.from, word) * 3,
    );
    const read = inBody(one.body, word);
    if (top + said + read > 0) fits++;
    if (top + said > 0) named++;
    score += top + said + read;
  }
  if (!joined && (!fits || fits < need)) return null;

  /* An icon, or a heading in a page, is small beside a page with the same name. */
  const small = one.entry.kind === "icon" || one.entry.href.includes("#");
  if (one.title.join("") === typed.join("")) score += small ? 15 : 40;
  else if (joined || starts(one.title, typed)) score += small ? 10 : 25;
  else if (typed.length > 1 && one.title.join(" ").includes(typed.join(" "))) score += 12;
  /* The words stand beside each other in what a page of the docs says. */
  if (typed.length > 1 && one.said.includes(` ${typed.join(" ")} `)) score += 6;
  /* "icons" is the page with all of them, also when an app has a page of that name. */
  /* A whole name beats the start of one, and the first thing it means beats the next. */
  score += Math.max(0, ...one.names.map((name) => (name.words.join(" ") === typed.join(" ") ? (KINDS[typed[0]] ? 60 : 26) : typed.join("").length > 2 && starts(name.words, typed) ? 14 : 0) - (name.place + 1) * 2));

  let view: EntryView | undefined;
  let top = 0;
  /* "popup membership offer" names the screen and then the state in it. */
  const left = asked.filter((word) => !best(one.title, word));
  for (const { view: at, words } of one.views) {
    const said = [asked, left].find((some) => some.length > 0 && some.every((word) => bestOf(words, word) > 0));
    if (!said) continue;
    const near = said.reduce((sum, word) => sum + bestOf(words, word), 0) / asked.length + (starts(words, typed) ? 1 : 0) - words.length / 100;
    if (near > top) [view, top] = [at, near];
  }
  /* One that shows it beats one that only says so. */
  if (view) score += top * 8 + (view.thumb ? 3 : 0);
  /* Its own name was meant, not a part of it. */
  if (starts(one.title, typed)) view = undefined;
  return { entry: one.entry, score: score + KIND[one.entry.kind] - (one.entry.kind === "component" && (one.entry.pro || one.entry.href.startsWith("/products/")) ? 2.5 : 0), view, read: !joined && named < need };
}

/** Letters to add, drop, change or swap to get from one word to the other. */
function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, at) => at);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const swap = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? before[j - 2] + 1 : Infinity;
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), swap);
    }
    [before, last] = [last, row];
  }
  return last[b.length];
}

const isKnown = (index: Index, asked: string) => [...index.words.keys()].some((word) => fit(word, asked) > 0) || (asked.length > 3 && index.all.some((one) => one.title.join("").startsWith(asked)));

/** The word that was meant. A mistake in the first letters of a long word counts too, while it is being typed. */
function nearest(index: Index, asked: string, limit: number) {
  let found: { word: string; far: number } | undefined;
  for (const [word, uses] of index.words) {
    if (word.length < 3) continue;
    let far = distance(asked, word, limit);
    /* The end is not there yet. That is a little less sure. */
    if (word.length > asked.length && asked.length > 3) far = Math.min(far, 0.5 + Math.min(...[-1, 0, 1].map((more) => distance(asked, word.slice(0, asked.length + more), limit))));
    if (far > limit + 0.5) continue;
    /* People get the first letter right, and mean the names of things. */
    far += (word[0] === asked[0] ? 0 : 0.6) - Math.min(uses, 5) / 20;
    if (!found || far < found.far) found = { word, far };
  }
  if (found) return found.word;
  /* Letters left out: "btn", "clndr". */
  if (asked.length < 3) return undefined;
  const short = [...index.words].filter(([word, uses]) => {
    if (!uses || word[0] !== asked[0]) return false;
    let at = 0;
    for (const letter of word) if (letter === asked[at]) at++;
    return at === asked.length;
  });
  return short.sort(([a], [b]) => a.length - b.length)[0]?.[0];
}

const LIMIT = (word: string) => (word.length < 4 ? 0 : word.length < 7 ? 1 : 2);

/** With `docs` every page that says the words counts, also beside one with that name. */
export function find(entries: Entry[], query: string, docs = false): Found {
  const typed = wordsOf(query);
  if (!typed.length) return { hits: [] };
  const index = indexOf(entries);
  const fixed = typed.map((word) => (word.length < 3 || KINDS[word] || isKnown(index, word) ? word : (nearest(index, word, LIMIT(word)) ?? word)));
  const real = fixed.filter((word) => !FILLER.has(word) && !KINDS[word]);
  const kinds = real.length ? fixed.flatMap((word) => KINDS[word] ?? []) : [];
  const asked = real.length ? real : fixed;
  /* "code block" is a name, and "dialog component" is the name "dialog". */
  const named = fixed.filter((word) => !KINDS[word]);
  const rated = (one: Ready, need: number) => {
    const whole = rate(one, asked, fixed, need);
    if (!whole) return [];
    /* All of it is its name, so the kind in it was not a wish. */
    if (kinds.length && one.title.join(" ") === fixed.join(" ")) return { ...whole, score: whole.score + 20 };
    if (!kinds.includes(sectionOf(one.entry.kind))) return whole;
    const short = rate(one, asked, named, need) ?? whole;
    const top = short.score > whole.score ? short : whole;
    return { ...top, score: top.score + 20 };
  };
  const run = (need: number) => index.all.flatMap((one) => rated(one, need)).sort((a, b) => b.score - a.score);

  const strict = run(asked.length);
  /* A page of the docs that happens to say all of the words is not a reason to leave out the screens that have some. */
  const firm = docs ? strict.length > 0 : strict.some((hit) => !hit.read);
  const hits = firm || asked.length < 2 ? strict : [...strict, ...run(Math.ceil(asked.length / 2)).filter((hit) => !strict.length || !hit.entry.body)].sort((a, b) => b.score - a.score);
  if (!hits.length) return { hits, ideas: ideasFor(index, asked) };
  /* A word in passing is not an answer when there are real ones. */
  const floor = hits[0].score / (docs ? 20 : 6);
  return { hits: hits.filter((hit) => hit.score >= floor), fixed: fixed.join(" ") === typed.join(" ") ? undefined : fixed.join(" "), loose: !strict.length };
}

/** The nearest words that name something. */
function ideasFor(index: Index, asked: string[]) {
  const word = asked.toSorted((a, b) => b.length - a.length)[0];
  if (word.length < 3) return [];
  return [...index.words]
    .filter(([other, uses]) => uses > 0 && other.length > 3)
    .map(([other]) => ({ other, far: distance(word, other, 9) / Math.max(word.length, other.length) - (other[0] === word[0] ? 0.1 : 0) }))
    .filter(({ far }) => far < 0.45)
    .sort((a, b) => a.far - b.far)
    .slice(0, 3)
    .map(({ other }) => other);
}

/** What a page of the docs says about some words: the line that has most of them, from a little before the first one. */
export function passage(entry: Entry, query: string): { text: string; hit: boolean }[] {
  const all = wordsOf(query);
  const asked = all.some((word) => !FILLER.has(word)) ? all.filter((word) => !FILLER.has(word)) : all;
  const isHit = (part: string) => wordsOf(part).some((word) => asked.some((one) => fit(word, one) > 0));
  const uses = (line: string) => asked.filter((one) => wordsOf(line).some((word) => fit(word, one) > 0)).length;
  let line = "";
  let most = -1;
  for (const one of entry.body ?? []) {
    const has = uses(one);
    if (has > most) [line, most] = [one, has];
  }
  const parts = line.split(/([A-Za-z0-9]+)/).filter(Boolean);
  const first = parts.findIndex(isHit);
  const from = first > 16 ? first - 8 : 0;
  const shown = parts.slice(from, from + 80);
  return [...(from ? [{ text: "… ", hit: false }] : []), ...shown.map((text) => ({ text, hit: isHit(text) }))].reduce<{ text: string; hit: boolean }[]>((joined, part) => {
    const last = joined.at(-1);
    if (last && last.hit === part.hit) last.text += part.text;
    else joined.push({ ...part });
    return joined;
  }, []);
}

/** The hits by section, the one with the best hit first and `last` at the end. */
export function grouped(hits: Hit[], sections = SECTIONS, last?: SectionId) {
  return sections.map((section) => ({ ...section, hits: hits.filter((hit) => section.kinds.includes(hit.entry.kind)) }))
    .filter((section) => section.hits.length)
    .sort((a, b) => Number(a.id === last) - Number(b.id === last) || b.hits[0].score - a.hits[0].score);
}

import { single, wordsOf } from "@/lib/find";
import { blockCards, latestCards } from "@/lib/latest";
import type { Entry } from "@/lib/library";
import type { About, MoreCard, MoreFile, Open } from "@/lib/more";
import { PRO_PRODUCTS, type ProProduct } from "@/lib/pro";
import { PRODUCT_LOGOS } from "@/lib/product-logos";
import { SHOWCASE, productOf } from "@/lib/showcase";

/*
 * What lib/more.ts compares, made from the names and texts that the search reads too. So a new screen or block is compared
 * with no list to edit. A new kind of purpose is a line in TOPICS.
 */

/** What people do with something, and the words that say so. A word counts with its plural. */
export const TOPICS: Record<string, string> = {
  "sign in": "auth signin login signup register password passkey 2fa otp sso verify authenticator",
  onboarding: "onboarding welcome checklist started survey",
  payments: "payment pay checkout payout refund charge dispute",
  billing: "billing invoice subscription plan pricing upgrade credit renew price downgrade",
  money: "bank transfer budget expense balance transaction cash currency accounting money tax payroll",
  investing: "invest stock crypto trading portfolio wallet",
  booking: "booking appointment reservation slot waitlist ticket",
  calendar: "calendar schedule week agenda shift",
  travel: "travel flight hotel trip passport",
  chat: "chat message conversation reply composer inbox",
  ai: "ai prompt model assistant agent answer",
  email: "email mail newsletter campaign",
  people: "member team invite role permission people",
  customers: "customer client patient contact crm",
  account: "profile account avatar session device",
  settings: "setting preference configure toggle",
  security: "security audit privacy permission key secret token encryption",
  analytics: "analytics chart report metric trend funnel graph insight retention statistic",
  tables: "table grid row column filter sort",
  files: "file folder upload document attachment download",
  writing: "editor write text markdown note page doc",
  pictures: "image picture photo gallery media moodboard",
  video: "video record recorder film recording",
  sound: "audio voice music microphone sound",
  forms: "form question answer field input survey quiz",
  application: "application loan mortgage visa insurance signature contract claim",
  code: "code diff commit repository branch pull review",
  deploy: "deploy build server domain environment region container",
  errors: "error log trace alert monitor incident issue status",
  developers: "api webhook sdk database query console terminal",
  tasks: "task project board todo issue kanban",
  search: "search find command palette filter",
  notifications: "notification alert reminder",
  support: "help support faq feedback",
  website: "landing marketing hero website testimonial footer",
  sharing: "share link public publish embed comment",
  design: "theme brand color font logo canvas",
  automation: "automation workflow rule trigger integration connect",
};
const SAID = Object.entries(TOPICS).map(([topic, words]) => [topic, new Set(words.split(" "))] as const);

/* These are in so many texts that they say nothing. */
const EMPTY = new Set("a about after again all also an and any are as at away back be before between both but by can come do down each every first for from get go goes has have here how if in into is it its keep last left like made make many more new next no not of off on once one only or other out over own pick put ready same say see set show shown small so some still take that the their them then there they thing this those through time to two under until up use what when where which while who whose why will with without work yet you your app plain screen product whole complete template".split(" "));

/* "Sign in" is one word for what it does. */
const stems = (text: string) => wordsOf(text.replaceAll(/\bsign(?:s|ed|ing)? (in|up)\b/gi, "sign$1").replaceAll(/\blog in\b/gi, "login").replaceAll(/\be-mail\b/gi, "email")).map(single);
const once = (words: string[]) => [...new Set(words)].filter((word) => word.length > 1 && !EMPTY.has(word) && !/^\d+$/.test(word));

/** What it does. One word in passing is not enough in a long text, so there it takes two. */
function topicsOf(name: string, text: string) {
  const [told, passing] = [new Set(stems(name)), stems(text)];
  return SAID.flatMap(([topic, words]) => ([...told].some((word) => words.has(word)) || passing.filter((word, at) => words.has(word) && passing.indexOf(word) === at).length > 1 ? [topic] : []));
}

const homeOf = ({ href, group }: Pick<Entry, "href" | "group">) => group ?? href.split("/")[2];

/** What is known about one entry of the library. */
function aboutOf(entry: Entry): About {
  const { kind, title, text, words, views = [], group } = entry;
  const home = homeOf(entry);
  const own = kind === "screen" && group ? `${title} ${views.map(({ label }) => label).join(" ")}` : `${title} ${words}`;
  const look = group && productOf(entry.href.split("/")[2])?.slug;
  return { does: topicsOf(kind === "screen" && group ? title : own, `${text} ${own}`), words: once(stems(`${own} ${text}`)), home, areas: SHOWCASE[home]?.kinds ?? [], ...(look && { look }) };
}

/** Every screen and block that stands alone, with what is known about it. Whole products are on top of a list of their own. */
export function moreFile(entries: Entry[]): MoreFile {
  const known = new Map(entries.map((entry) => [entry.href, entry]));
  const all = [...latestCards(entries).filter(({ kind }) => kind === "screen"), ...blockCards(entries)].map((card): MoreCard => ({ ...card, live: undefined, about: aboutOf(known.get(card.href)!) }));
  /* A word that only one has is shared with nobody. */
  const counts = new Map<string, number>();
  for (const { about } of all) for (const word of about.words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return {
    cards: all.map((card) => ({ ...card, about: { ...card.about, words: card.about.words.filter((word) => counts.get(word)! > 1) } })),
    homes: Object.fromEntries(PRO_PRODUCTS.map(({ slug, title }) => [slug, { label: title.replace(/ app$/, ""), logo: PRODUCT_LOGOS[slug] }])),
  };
}

/** The same for what has no card in that file: a flow, a screen or a component of a product. */
export const openPiece = (slug: string, piece: { kind: Entry["kind"]; slug: string; title: string; description: string; words: string }): Open => {
  const href = `/products/${slug}/${piece.slug}`;
  return { href, kind: piece.kind, about: aboutOf({ kind: piece.kind, title: piece.title, text: piece.description, words: piece.words, href, from: "", pro: false }) };
};

/** How much of a product is about each topic: the share of its flows that do it. */
const shares = (product: ProProduct) => {
  const flows = product.flows.map((flow) => topicsOf(`${flow.title} ${flow.words}`, flow.text));
  return (topic: string) => flows.filter((does) => does.includes(topic)).length / flows.length;
};

/** A whole product is about what it does more than the others do. Every app has settings and a page to sign in, and those say nothing about it. */
export function openProduct(slug: string): Open {
  const product = PRO_PRODUCTS.find((one) => one.slug === slug)!;
  const all = PRO_PRODUCTS.map(shares);
  const own = shares(product);
  const more = (topic: string) => own(topic) - all.reduce((sum, share) => sum + share(topic), 0) / all.length;
  const href = `/products/${slug}`;
  const about = aboutOf({ kind: "product", title: product.title, text: `${SHOWCASE[slug].line} ${product.description}`, words: "", href, from: "", pro: false });
  const most = Object.keys(TOPICS).filter((topic) => more(topic) > 0.03).sort((a, b) => more(b) - more(a)).slice(0, 6);
  return { href, kind: "product", about: { ...about, does: most } };
}

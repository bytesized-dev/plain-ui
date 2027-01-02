import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Outline } from "@/components/docs/icon-outlines";
import { componentInfo, componentPrompt, iconsIn, partPrompt, screenInfo, screenPrompt } from "@/lib/agent";
import { findComponent, type Prop } from "@/lib/catalog";
import { componentDetails } from "@/lib/details";
import { exampleSource } from "@/lib/examples";
import { findGradient } from "@/lib/gradients";
import { highlight } from "@/lib/highlight";
import type { InSheet } from "@/lib/pro-icon-pictures";
import { SCREEN_CATEGORIES, findScreen } from "@/lib/screens";
import { findProComponent, findProScreen, findProduct, picturesOf, piecesOf, viewsOf, type Pictures, type ProPiece, type ProProduct } from "@/lib/pro";
import type { About } from "@/lib/more";
import { openPiece } from "@/lib/more-data";
import { liveOf } from "@/lib/pro-live";
import { PRODUCT_LOGOS, type ProductLogo } from "@/lib/product-logos";
import { productOf } from "@/lib/showcase";
import { SKILLS } from "@/lib/skills";

/*
 * What the view of one thing in the library shows around its preview. The page of a thing gets it from
 * the server. The same view over a list asks for it at /api/items/<kind>/<name>, so both are one design.
 */
export type ItemKind = "component" | "screen" | "icon" | "part" | "skill" | "gradient";
export type ItemCode = { /** Which example or style it belongs to. Left out, it goes with all of them. */ of?: string; label: string; file?: string; code: string; html: string };
/** A sentence, or one that ends in links. */
export type ItemLine = string | { text: string; links: { href: string; title: string }[] };
export type ItemData = {
  title: string;
  /** One line. */
  text: string;
  /** What the shadcn command adds. */
  install: string;
  /** Folded parts of the Code tab, after the install command. */
  code: ItemCode[];
  /** Where the whole file is, when it is too long to come along. */
  source?: string;
  /** Other live versions of it, for the panel at the side. */
  examples: { id: string; title: string; text: string }[];
  drawing?: Outline;
  /** For an icon of Plain Pro: a picture of every look of it. It has no code here. */
  picture?: string;
  /** Icons to look at next. */
  icons?: { name: string; title: string; drawing?: Outline; sheet?: InSheet }[];
  lists: { title: string; items: ItemLine[] }[];
  /** For something in the live demos of Plain Pro: where each page and state of it runs, and its picture. */
  views?: { id: string; label: string; live: string; pictures?: Pictures }[];
  /** What a skill makes an agent do. */
  does?: string[];
  props?: Prop[];
  /** Whose props each part of a component takes too. */
  takes?: { label: string; href: string } | "element";
  keyboard?: [string, string][];
  related: { href: string; title: string }[];
  /** The group a screen is in, and the product it is the way in to. */
  part?: { href: string; title: string; /** Of the product something is a part of. */ logo?: ProductLogo; product?: { href: string; title: string } };
  /** What "More like this" goes by, for what is in no list of its own (lib/more.ts). */
  about?: About;
  /** For an AI tool. `link` is short enough for an address. */
  prompt: { full: string; link: string };
};

/** Colours code. A script outside Next brings `highlighted`, which has no cache. */
export type Paint = typeof highlight;

const file = (path: string) => readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8");
const list = (title: string, items: ItemLine[] = []) => (items.length ? [{ title, items }] : []);

const linkTo = (name: string) => ({ href: `/components/${name}`, title: findComponent(name)?.title ?? name });

/* What comes with Plain Pro has a preview and how to get it, and no code, props or usage. */
const ofPro = (name: string) => ({ install: `@plain-pro/${name}`, code: [], examples: [], related: [], prompt: { full: "", link: "" } });

function proComponentData(name: string): ItemData | undefined {
  const item = findProComponent(name);
  if (!item) return;
  return { ...ofPro(name), title: item.title, text: item.summary ?? item.description, lists: [], views: [{ id: name, label: item.title, live: `/view/${name}`, pictures: picturesOf(name) }] };
}

function proScreenData(name: string): ItemData | undefined {
  const found = findProScreen(name);
  if (!found) return;
  const { set, screen } = found;
  const views = viewsOf(set, screen);
  return {
    ...ofPro(name),
    title: screen.title,
    text: screen.summary ?? screen.description,
    lists: views.length > 1 ? [{ title: "Pages and states", items: [`${views.map(({ label }) => label).join(", ")}.`] }] : [],
    views,
    part: { href: `/screens/${set.id}`, title: set.label },
  };
}

function partData(product: ProProduct, piece: ProPiece): ItemData {
  const names = piece.kind === "flow" ? piece.flow.parts : [piece.part.name];
  return {
    ...ofPro(""),
    install: names.map((name) => `@${product.free ? "plain-ui" : "plain-pro"}/${name}`).join(" "),
    ...(product.free && { prompt: partPrompt(product, piece, names), source: piece.kind === "flow" ? undefined : `/api/source/${piece.part.name}` }),
    title: piece.title,
    text: piece.description,
    ...(piece.kind !== "block" && { about: openPiece(product.slug, piece).about }),
    lists: [],
    views: [{ id: piece.slug, label: piece.title, live: liveOf(piece), pictures: picturesOf(piece.picture) }],
    part: { href: `/products/${product.slug}`, title: product.title, logo: PRODUCT_LOGOS[product.slug] },
  };
}

/** The flows, screens, blocks and components of a product, by their address in it. A list asks for all of them at once. */
export function partsData(slug: string): Record<string, ItemData> | undefined {
  const product = findProduct(slug);
  return product && Object.fromEntries(piecesOf(product).map((piece) => [piece.slug, partData(product, piece)]));
}

/* One command brings all of them, because they send each other work. */
function skillData(id: string): ItemData | undefined {
  const skill = SKILLS.find((one) => one.id === id);
  if (!skill) return;
  return { ...ofPro("skills"), title: skill.title, text: skill.text, does: skill.does, lists: [{ title: "When your agent reads it", items: [skill.when] }] };
}

async function componentData(name: string, paint: Paint): Promise<ItemData | undefined> {
  const item = findComponent(name);
  if (!item) return proComponentData(name);
  const details = componentDetails(name);
  const examples = details?.examples ?? [];
  const icons = iconsIn(item.usage);
  const { files, packages, parts } = componentInfo(item);
  return {
    title: item.title,
    text: item.summary ?? item.description,
    install: `@plain-ui/${name}`,
    code: [
      { of: "", label: "Usage", code: item.usage, html: await paint(item.usage) },
      ...(await Promise.all(
        examples.map(async ({ id }) => {
          const code = exampleSource(name, id);
          return { of: id, label: "Usage", code, html: await paint(code) };
        }),
      )),
      ...(await Promise.all(
        files.map(async (path) => {
          const code = file(path);
          return { label: "Code", file: path, code, html: await paint(code) };
        }),
      )),
    ],
    examples,
    lists: [
      ...list("When to use it", item.notes),
      ...list("When not to use it", details?.avoid.map(({ text, use }) => (use ? { text, links: [{ ...linkTo(use), title: `Use ${linkTo(use).title}` }] } : text))),
      ...list("Styling", item.styling),
      ...list("Screen readers", details?.a11y),
      ...list("Motion", details?.motion),
      ...list("Small screens", details?.responsive),
      ...list("What it adds", [`${files.join(", ")} and the token file.`, ...(packages.length ? [`From npm: ${packages.join(", ")}.`] : []), ...(parts.length ? [{ text: "It brings", links: parts.map(linkTo) }] : []), ...(icons.length ? [`The icons in the example come with ${icons.map((icon) => `@plain-ui/icon-${icon}`).join(" ")}.`] : [])]),
    ],
    props: item.props,
    takes: item.primitive ?? "element",
    keyboard: details?.keyboard,
    prompt: componentPrompt(item),
    related: (details?.related ?? []).flatMap((one) => findComponent(one) ?? []).map((one) => ({ href: `/components/${one.name}`, title: one.title })),
  };
}

async function screenData(name: string, paint: Paint): Promise<ItemData | undefined> {
  const item = findScreen(name);
  if (!item) return proScreenData(name);
  const product = productOf(name);
  return {
    title: item.title,
    text: item.summary ?? item.description,
    install: `@plain-ui/${name}`,
    code: [{ label: "Usage", code: item.usage, html: await paint(item.usage) }],
    source: `/api/source/${name}`,
    examples: [],
    lists: list("Good to know", item.notes),
    props: item.props,
    prompt: screenPrompt(item),
    part: { href: `/screens/${item.category}`, title: SCREEN_CATEGORIES.find(({ id }) => id === item.category)!.label, product: product && { href: `/products/${product.slug}`, title: product.title } },
    related: screenInfo(item).parts.flatMap((one) => findComponent(one) ?? []).map((one) => ({ href: `/components/${one.name}`, title: one.title })),
  };
}

/** A free one is props of the Gradient component, so it has all that is known about that. Its code is made in the page, from what someone set. */
async function gradientData(name: string, paint: Paint): Promise<ItemData | undefined> {
  const one = findGradient(name);
  if (!one) return;
  const text = `${one.surface}, still or slowly moving.`;
  if (one.pro) return { ...ofPro("gradient-presets"), title: one.title, text, lists: [], related: [linkTo("gradient")] };
  const all = (await componentData("gradient", paint))!;
  return { ...all, title: one.title, text, code: all.code.filter(({ file }) => file), examples: [], related: [linkTo("gradient"), ...all.related] };
}

const READ = { gradient: gradientData, component: componentData, screen: screenData, icon: async (name: string, paint: Paint) => (await import("./item-icon")).iconData(name, paint), part: async (name: string) => partsData(name.split("/")[0])?.[name.split("/")[1]], skill: async (name: string) => skillData(name) };

export const itemData = (kind: ItemKind, name: string, paint: Paint = highlight) => READ[kind](name, paint);
export const isItemKind = (kind: string): kind is ItemKind => kind in READ;

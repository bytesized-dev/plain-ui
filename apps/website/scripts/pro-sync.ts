/*
 * Fills the Pro catalogue of this site from Plain Pro, which is a private
 * repository. Plain Pro is the one source: a screen, a product or a part that
 * is new there shows up here with no page to edit.
 *
 *   pnpm pro:sync                 reads ../plain-pro
 *   pnpm pro:sync <folder>        reads another checkout
 *
 * This repository is public, so only the words listed below are copied: names,
 * titles, descriptions, search words, the names of the views and the text of the
 * license. Never code, props, usage or registry files. tests/pro.test.ts holds it to that.
 *
 * The pictures are a second step, because they need Plain Pro running:
 * scripts/pro-pictures.ts.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import type { ProCatalogue, ProComponent, ProFlow, ProPart, ProProduct, ProScreen, ProSet } from "@/lib/pro";
import { proFolder } from "@/lib/pro-folder";
import { SCREENS } from "@/lib/screens";

const OUT = "content/pro/catalogue.json";
const LICENSE_OUT = "content/pro/license.json";

/* What Plain Pro has in its own lists. Only the fields read here are named. */
type TheirScreen = Pick<ProScreen, "name" | "title" | "description" | "summary" | "mode"> & { category: string };
type TheirPart = Pick<ProPart, "name" | "title" | "description" | "words">;
type TheirComponent = ProComponent & { category: string };
type TheirProduct = {
  name: string;
  title: string;
  description: string;
  href: string;
  flows: ProFlow[];
  groups: { id: string; title: string; text: string; kind: "component" | "block" | "screen"; parts: TheirPart[] }[];
};

/* The screen that says most about a product. Without a line here, it is the one its first flow starts on. */
const COVERS: Record<string, string> = { loft: "loft-chat-screen", latch: "latch-overview-screen", alcove: "alcove-feed-screen", weft: "weft-overview-screen", sorrel: "sorrel-visit-screen", vane: "vane-home-screen", parley: "parley-form-screen", coffer: "coffer-home-screen", gantry: "gantry-service-screen", tender: "tender-payment-screen", trellis: "trellis-calendar-screen" };

/* The same for a set. The sets come in this order, what most products need first, and a new one after them. */
const SET_COVERS: Record<string, string> = {
  billing: "brick-checkout-screen",
  booking: "mirror-booking-screen",
  money: "cobalt-stocks-screen",
  applications: "wharf-visa-screen",
  studio: "vibe-images-screen",
  console: "strata-deploy-screen",
  teamwork: "focus-issues-screen",
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Read with the paths of Plain Pro, or an "@/" in its lists would look for the file here. */
async function load<T>(folder: string, file: string): Promise<Partial<T>> {
  const path = join(folder, file);
  if (!existsSync(path)) return {};
  const read = `console.log(JSON.stringify(await import(${JSON.stringify(pathToFileURL(path).href)})))`;
  const env = { ...process.env, TSX_TSCONFIG_PATH: join(folder, "tsconfig.json") };
  return JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", read], { encoding: "utf8", env, maxBuffer: 1e8 }));
}

/** The steps or views a demo can open, read from its source, the way e2e/pages.ts does for the free ones. */
function views(folder: string, screen: string): Pick<ProScreen, "param" | "views"> {
  const path = join(folder, "components/docs/screen-demos", `${screen}.tsx`);
  const list = existsSync(path) ? readFileSync(path, "utf8").match(/^const (STEPS|VIEWS)\b[^=]*= \[\n([\s\S]*?)^\]/m) : null;
  if (!list) throw new Error(`Can't read the views of ${screen} in ${path}`);
  return {
    param: list[1] === "STEPS" ? "step" : "view",
    views: [...list[2].matchAll(/^ {2}\{ value: "([^"]+)", label: "((?:[^"\\]|\\.)*)"/gm)].map(([, id, label]) => ({ id, label: label.replace(/^\d+\. /, "").replaceAll('\\"', '"') })),
  };
}

async function setsOf(folder: string): Promise<ProSet[]> {
  const theirs = await load<{ SCREENS: TheirScreen[]; SCREEN_CATEGORIES: { id: string; label: string; text: string }[] }>(folder, "lib/screens.ts");
  const free = new Set(SCREENS.map((screen) => screen.name));
  const pro = (theirs.SCREENS ?? []).filter((screen) => !free.has(screen.name));
  return (theirs.SCREEN_CATEGORIES ?? []).flatMap(({ id, label, text }) => {
    const screens = pro.filter((screen) => screen.category === id).map(({ name, title, description, summary, mode }) => ({ name, title, description, summary, mode: mode ?? ("light" as const), ...views(folder, name) }));
    const cover = screens.some((screen) => screen.name === SET_COVERS[id]) ? SET_COVERS[id] : screens[0]?.name;
    return cover ? [{ id, label, text, cover, screens }] : [];
  });
}

/** The components that belong to no product. Their usage, notes and props stay in Plain Pro. */
async function componentsOf(folder: string): Promise<ProComponent[]> {
  const { PRO_COMPONENTS = [] } = await load<{ PRO_COMPONENTS: TheirComponent[] }>(folder, "lib/catalog-pro.ts");
  const other = PRO_COMPONENTS.find((one) => one.category !== "animated");
  if (other) throw new Error(`${other.name} is in the category ${other.category}. The site only shows animated ones, so give it a place first`);
  return PRO_COMPONENTS.map(({ name, title, description, summary }) => ({ name, title, description, summary }));
}

/* What has only types and sums in it is code for the rest of the product. There is nothing to see. */
const isSeen = (part: TheirPart) => !/^types\b/.test(part.words);

/** The groups of a product with what can be seen. A part that is listed with the screens it belongs to is a block. */
function groupsOf(product: TheirProduct): ProProduct["groups"] {
  return product.groups.flatMap(({ id, title, text, kind, parts }) => {
    const seen = parts.filter(isSeen).map(({ name, title, description, words }) => ({ name, slug: name.replace(`${product.name}-`, ""), title, description, words }));
    const isScreen = (part: ProPart) => part.name.endsWith("-screen");
    const others = kind === "screen" ? seen.filter((part) => !isScreen(part)) : [];
    const groups: ProProduct["groups"] = [{ id, title, text, kind, parts: seen.filter((part) => !others.includes(part)) }];
    if (others.length) groups.push({ id: `${id}-parts`, title, text, kind: "block", parts: others });
    return groups;
  });
}

/* Still being built in Plain Pro. The site shows a product once it is finished, so its line goes away then. */
const UNFINISHED: string[] = [];

async function productsOf(folder: string): Promise<ProProduct[]> {
  const { PRODUCTS = [] } = await load<{ PRODUCTS: TheirProduct[] }>(folder, "lib/products.ts");
  return PRODUCTS.filter((product) => !UNFINISHED.includes(product.name)).map((product) => {
    const groups = groupsOf(product);
    const shown = new Set(groups.flatMap((group) => group.parts.map((part) => part.name)));
    return {
      name: product.name,
      slug: slug(product.title),
      title: product.title,
      description: product.description,
      href: product.href,
      cover: COVERS[product.name] ?? product.flows[0].parts[0],
      flows: product.flows.map(({ id, title, text, words, parts, href }) => ({ id, title, text, words, parts: parts.filter((name) => shown.has(name)), href })),
      groups,
    };
  });
}

/** The rules of the license, a heading and its text each. What comes after the line at the end is the MIT text of the free parts. */
function licenseOf(folder: string): [title: string, text: string][] {
  const [rules] = readFileSync(join(folder, "../LICENSE.md"), "utf8").split("\n---\n");
  const parts = rules.split(/^## /m).slice(1).map((part): [string, string] => {
    const [title, ...text] = part.trim().split("\n");
    return [title, text.join(" ").trim()];
  });
  if (!parts.length || parts.some(([, text]) => !text)) throw new Error("Can't read the parts of LICENSE.md");
  return parts;
}

async function sync() {
  const folder = proFolder(process.argv[2]);
  if (!existsSync(join(folder, "package.json"))) throw new Error(`There is no Plain Pro in ${folder}. Give its folder: pnpm pro:sync <folder>`);
  const catalogue: ProCatalogue = { products: await productsOf(folder), sets: await setsOf(folder), components: await componentsOf(folder) };
  const license = licenseOf(folder);
  const order = Object.keys(SET_COVERS);
  const place = (set: ProSet) => (order.includes(set.id) ? order.indexOf(set.id) : order.length);
  catalogue.sets.sort((a, b) => place(a) - place(b));
  if (!catalogue.sets.length || !catalogue.products.length || !catalogue.components.length) throw new Error(`Found ${catalogue.sets.length} sets, ${catalogue.products.length} products and ${catalogue.components.length} components in ${folder}. Nothing was written`);

  const before = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  const after = `${JSON.stringify(catalogue, null, 1)}\n`;
  writeFileSync(OUT, after);
  writeFileSync(LICENSE_OUT, `${JSON.stringify(license, null, 1)}\n`);
  const screens = catalogue.sets.reduce((sum, set) => sum + set.screens.length, 0);
  console.log(`${catalogue.products.length} products, ${screens} screens in ${catalogue.sets.length} sets and ${catalogue.components.length} components. ${before === after ? "Nothing changed." : `Wrote ${OUT}. Now run pnpm pro:pictures for the ones that have none.`}`);
}

void sync();

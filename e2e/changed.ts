/*
 * What a change can reach. A pull request opens only that, in Chrome. When the
 * change is risky, it opens in the engines of Safari and Firefox too. The night
 * opens everything in all three.
 *
 * E2E_STEPS=changed  what differs from main, with every step of a screen whose own code changed (the default)
 * E2E_STEPS=first    every page, and the first step of each screen
 * E2E_STEPS=all      every step of every screen, at both sizes in both modes
 * E2E_BASE           the commit to compare with, origin/main by default
 */
import { execFileSync } from "node:child_process";
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const mode = process.env.E2E_STEPS ?? "changed";
if (!["first", "changed", "all"].includes(mode)) throw new Error(`E2E_STEPS is ${mode}. It can be first, changed or all`);

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

/** The files that differ from the base, with the ones not committed yet. */
function changedFiles() {
  const base = git("merge-base", process.env.E2E_BASE ?? "origin/main", "HEAD");
  const lists = [git("diff", "--name-only", base), git("ls-files", "--others", "--exclude-standard")];
  return new Set(lists.join("\n").split("\n").filter(Boolean));
}

/** These are under every page, and no import says so. */
const UNDER_ALL = /^(registry\/|public\/r\/index|apps\/website\/(app\/(globals\.css|fonts)|next\.config|package\.json|pnpm-lock|scripts\/kit-|lib\/site-look)|package\.json|pnpm-lock|tsconfig|playwright\.config|e2e\/(changed|open\.spec|pages|test)\.ts)/;

/** No page is made from these. Anything that is not here counts, so a new folder is tested. */
const QUIET = /^(tests|scripts|public\/r|\.claude|\.changes|\.github|\.vscode)\/|^[^/]+\.md$|^(LICENSE|\.gitignore|eslint(\.links)?\.config\.mjs|vitest\.config\.mts)$/;

/*
 * These name every component, screen or icon. Following them would say that each
 * touches the others. One that is added or changed is found by its own files.
 */
const LISTS = /^(docs\/((screen-)?demos\/index|example|icon-drawings)|lib\/(screens|catalog|icons|examples|details\/index))\.tsx?$/;

/* The pages the tests open are the website's. */
const SITE = "apps/website";

const parsed = new Map<string, string[]>();

/** The files of this repo that a file imports. */
function imports(file: string) {
  const known = parsed.get(file);
  if (known) return known;
  const found = [...readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*"((?:@\/|\.)[^"]+)"/g)].flatMap(([, path]) => {
    const at = path.startsWith("@/") ? path.slice(2) : normalize(join(dirname(file), path));
    return [at, `${at}.ts`, `${at}.tsx`, `${at}/index.ts`, `${at}/index.tsx`].filter((name) => /\.\w+$/.test(name) && existsSync(name)).slice(0, 1);
  });
  parsed.set(file, found);
  return found;
}

/** A file and all it is made of. A list counts itself, but not what it names. */
function reach(file: string, seen = new Set<string>()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  /* A page of the website counts itself and not what it imports: that is the website's, which has tests of its own. */
  if (/\.tsx?$/.test(file) && existsSync(file) && !LISTS.test(file) && !file.startsWith(`${SITE}/`)) for (const next of imports(file)) reach(next, seen);
  return seen;
}

const reached = new Map<string, Set<string>>();
function madeOf(file: string) {
  if (!reached.has(file)) reached.set(file, reach(file));
  return reached.get(file)!;
}

/** The files behind an address: its page and the layouts around it. */
export function filesOf(address: string) {
  const parts = address.split("?")[0].split("/").filter(Boolean);
  const fits = (file: string) => {
    const folders = dirname(file).split("/").slice(3).filter((one) => !one.startsWith("("));
    return folders.length === parts.length && folders.every((one, at) => one.startsWith("[") || one === parts[at]);
  };
  const pages = globSync(`${SITE}/app/**/page{,.local}.tsx`).filter(fits);
  /* A folder with a real name wins over one that takes any. */
  const page = pages.sort((one, other) => one.split("[").length - other.split("[").length)[0];
  if (!page) throw new Error(`No page.tsx answers ${address}`);
  const files = [page];
  for (let folder = dirname(page); folder !== SITE; folder = dirname(folder)) for (const layout of [`${folder}/layout.tsx`, `${folder}/layout.local.tsx`]) if (existsSync(layout)) files.push(layout);
  /* The live part of a page comes from a list. */
  const demo = { demo: "demos", view: "screen-demos" }[parts[0]];
  if (demo && existsSync(`docs/${demo}/${parts[1]}.tsx`)) files.push(`docs/${demo}/${parts[1]}.tsx`);
  if (parts[0] === "demo" && existsSync(`docs/examples/${parts[1]}.tsx`)) files.push(`docs/examples/${parts[1]}.tsx`);
  return files;
}

const changed = mode === "changed" ? changedFiles() : new Set<string>();
/** The nightly run: every step of every screen, at both sizes in both modes. */
export const everything = mode === "all";
const all = mode !== "changed" || [...changed].some((file) => UNDER_ALL.test(file));

/** Does the change reach the demo or the examples of this component? */
export function touchedDemo(name: string) {
  if (all) return mode !== "first";
  const files = [`docs/demos/${name}.tsx`, `docs/examples/${name}.tsx`].filter((file) => existsSync(file));
  return files.some((file) => [...madeOf(file)].some((one) => changed.has(one)));
}

/** Does the change reach this address, or anything its page is made of? */
export function touched(address: string) {
  if (all) return true;
  if (!changed.size) return false;
  return filesOf(address).some((file) => [...madeOf(file)].some((one) => changed.has(one)));
}

/** Does the change reach a product: its pages, its parts, its own list or its flows? */
export function touchedProduct(name: string) {
  if (all) return true;
  /* A removed file is in no folder any more, so the address says whose it was. */
  if ([...changed].some((file) => [`preview/app/${name}/`, `components/${name}/`, `lib/product-${name}.ts`, `e2e/${name}`, "e2e/person."].some((start) => file.startsWith(start)))) return true;
  const files = [...globSync(`preview/app/${name}/**/*.tsx`), `docs/product-demos/${name}.tsx`];
  return files.some((file) => [...madeOf(file)].some((one) => changed.has(one)));
}

/** A changed file under this many screens is a shared one. */
const MANY = 12;

/** What is around every page. */
const frame = new Set([`${SITE}/app/layout.tsx`, `${SITE}/app/view/layout.tsx`, `${SITE}/app/(forms)/layout.local.tsx`]);

/** The changed files that many screens are made of. */
const shared = new Set<string>();
if (changed.size) {
  const demos = globSync("docs/screen-demos/*.tsx").filter((file) => !LISTS.test(file));
  for (const file of changed) if (demos.filter((demo) => madeOf(demo).has(file)).length >= MANY) shared.add(file);
}

/** Did the code of this screen itself change, and not only a part that many share? */
export function ownChange(name: string) {
  if (mode !== "changed") return everything;
  return [...madeOf(`docs/screen-demos/${name}.tsx`)].some((file) => changed.has(file) && !shared.has(file));
}

/** Can the change be seen in a browser at all? */
export const visible = mode !== "changed" || [...changed].some((file) => !QUIET.test(file));

/** Why the change has to pass in all three browsers before it is merged. Empty when Chrome is enough. */
export const risks = [...changed].flatMap((file) => {
  if (shared.has(file)) return [`${file} is under many screens`];
  if (frame.has(file)) return [`${file} is around every page`];
  if (UNDER_ALL.test(file) && !file.startsWith("e2e/")) return [`${file} is under every page`];
  return [];
});

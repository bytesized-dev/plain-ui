/*
 * Checks the hand-kept lists that have to agree with each other: registry.json,
 * the files it ships, public/r, the catalog, screens, icons, demos,
 * details, examples, the logo, the design tokens, the version and the change notes. AGENTS.md says what goes where.
 *
 * pnpm check:consistency
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { MARK } from "@/components/blocks/plain-mark";
import { componentDetails } from "@/lib/details";
import { COMPONENTS } from "@/lib/catalog";
import { COLOUR_GROUPS, DENSITY, DURATIONS, EASINGS, SHADOWS } from "@/lib/design-tokens";
import { exampleSource } from "@/lib/examples";
import { FREE_PRODUCTS } from "@/lib/free-products";
import { ICONS } from "@/lib/icons";
import { productParts } from "@/lib/product";
import { SCREENS } from "@/lib/screens";
import { UNRELEASED, readNotes, readReleases } from "@/lib/releases";
import { KIT_VERSION } from "@/lib/site";

import { keepAsChild } from "./registry-build";

type RegistryItem = {
  name: string;
  type: string;
  files?: { path: string; type: string; target?: string }[];
  dependencies?: string[];
  registryDependencies?: string[];
};

const root = process.cwd();
const read = (file: string) => readFileSync(join(root, file), "utf8");
const problems: string[] = [];
const fail = (section: string, message: string) => problems.push(`${section}: ${message}`);

/* Names in a folder, without the extension. */
const filesIn = (dir: string) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.replace(/\.tsx$/, ""));

/* The keys of a top-level object literal `<declaration> = {` ... `};`, from source. */
function objectKeys(file: string, declaration: string) {
  const source = read(file);
  const start = source.indexOf(declaration);
  if (start < 0) throw new Error(`${file}: no ${declaration}`);
  const end = source.indexOf("\n};", start);
  const body = source.slice(start, end);
  return [...body.matchAll(/^ {2}(?:"([a-z0-9-]+)"|([a-z][a-z0-9]*)):/gm)].map((m) => m[1] ?? m[2]);
}

/* Reports what is in one list and not the other. */
function same(section: string, aName: string, a: Iterable<string>, bName: string, b: Iterable<string>) {
  const left = new Set(a);
  const right = new Set(b);
  for (const name of left) if (!right.has(name)) fail(section, `'${name}' is in ${aName} but not in ${bName}`);
  for (const name of right) if (!left.has(name)) fail(section, `'${name}' is in ${bName} but not in ${aName}`);
}

function duplicates(section: string, list: string, names: string[]) {
  const seen = new Set<string>();
  for (const name of names) {
    if (seen.has(name)) fail(section, `'${name}' is listed twice in ${list}`);
    seen.add(name);
  }
}

/* Registry: files, dependencies, public/r and imports. */
const registry: { items: RegistryItem[] } = JSON.parse(read("registry.json"));
const items = new Map(registry.items.map((item) => [item.name, item]));
duplicates("registry", "registry.json", registry.items.map((i) => i.name));
const registered = new Set(registry.items.flatMap((i) => (i.files ?? []).map((f) => f.path)));

/* Every install has these, or an item that needs them says so through the tokens. */
const ALWAYS_THERE = new Set(["react", "react-dom"]);
/* The pages of a product are for Next.js, so the app has it. */
const forNext = new Set([...FREE_PRODUCTS.map((p) => p.app), "fresh-start"]);
const packageOf = (path: string) => path.split("/").slice(0, path.startsWith("@") ? 2 : 1).join("/");
const nameOf = (dependency: string) => dependency.replace(/^(@?[^@]+)@.*$/, "$1");
const pkgJson: { dependencies: Record<string, string> } = JSON.parse(read("package.json"));

for (const item of registry.items) {
  if (!existsSync(join(root, "public/r", `${item.name}.json`))) fail("registry", `public/r/${item.name}.json is missing, run pnpm registry:build`);
  else if (JSON.parse(read(`public/r/${item.name}.json`)).files?.some((f: { content?: string }) => f.content && keepAsChild(f.content) !== f.content))
    fail("registry", `public/r/${item.name}.json has an asChild that the shadcn CLI rewrites. Run pnpm registry:build, not shadcn build`);
  const deps = new Set<string>();
  for (const dep of item.registryDependencies ?? []) {
    if (!dep.startsWith("@plain-ui/")) continue;
    deps.add(dep.slice("@plain-ui/".length));
    if (!items.has(dep.slice("@plain-ui/".length))) fail("registry", `${item.name} depends on ${dep}, which is not an item`);
  }
  /* npm packages: listed with a range, and exactly the ones the files import. */
  const listed = new Set((item.dependencies ?? []).map(nameOf));
  const imported = new Set<string>();
  for (const dependency of item.dependencies ?? []) {
    const range = dependency.slice(nameOf(dependency).length + 1);
    if (!range) fail("registry", `${item.name} lists ${dependency} with no version range, so an old copy in the app would stay`);
    const ours = pkgJson.dependencies[nameOf(dependency)];
    if (range && ours && !ours.replace(/^\^/, "").startsWith(range.replace(/^\^/, ""))) fail("registry", `${item.name} asks for ${dependency}, but package.json has ${ours}`);
  }
  for (const { path, type, target } of item.files ?? []) {
    /* A file that is not ui, lib or a hook lands loose in components on Windows unless it has a target. */
    if (type === "registry:component" && !target?.startsWith("@components/")) fail("registry", `${item.name} lists ${path} without a target under @components/`);
    if (!existsSync(join(root, path))) {
      fail("registry", `${item.name} lists ${path}, which does not exist`);
      continue;
    }
    if (!/\.tsx?$/.test(path)) continue;
    /* The shadcn CLI drops a comment above the first statement, and "use client" with it in an app without RSC. */
    if (/^\s*\/[*/]/.test(read(path).replace(/^["']use client["'];?/, ""))) fail("registry", `${path} starts with a comment, which the shadcn CLI drops. Put it below the imports or the first type`);
    for (const [, from] of read(path).matchAll(/(?:from|import) ["']([^"'\s$]+)["']/g))
      if (!from.startsWith("@/") && !from.startsWith(".") && !ALWAYS_THERE.has(packageOf(from)) && !(forNext.has(item.name) && packageOf(from) === "next")) imported.add(packageOf(from));
    for (const [, file] of read(path).matchAll(/from ["']@\/lib\/([a-z0-9-]+)["']/g))
      if (file !== "utils" && file !== item.name && !deps.has(file)) fail("registry", `${item.name} imports lib/${file} but does not list @plain-ui/${file}`);
    for (const [, kind, file] of read(path).matchAll(/from ["']@\/components\/(ui|blocks|screens|icons)\/([a-z0-9-]+)["']/g)) {
      const name = kind === "icons" ? (file === "icon" ? null : `icon-${file}`) : file;
      const bundled = (item.files ?? []).some((f) => f.path.replace(/\.tsx?$/, "") === `components/${kind}/${file}`);
      if (name && name !== item.name && !bundled && !deps.has(name))
        fail("registry", `${item.name} imports components/${kind}/${file} but does not list @plain-ui/${name}`);
    }
    /* A part of a product: components/parley/ui/button is parley-button. What the app has of its own goes with it. */
    for (const [, product, file] of read(path).matchAll(/from ["']@\/components\/([a-z]+)\/(?:(?:ui|blocks|screens)\/)?([a-z0-9-]+)["']/g)) {
      if (!FREE_PRODUCTS.some((p) => p.name === product)) continue;
      const name = `${product}-${file}`;
      const bundled = (item.files ?? []).some((f) => f.path.startsWith(`components/${product}/`) && f.path.endsWith(`/${file}.tsx`));
      if (name !== item.name && !bundled && !deps.has(name)) fail("registry", `${item.name} imports ${product}/${file} but does not list @plain-ui/${name}`);
    }
  }
  for (const name of imported) if (!listed.has(name)) fail("registry", `${item.name} imports ${name} but does not list it under dependencies`);
  for (const name of listed) if (!imported.has(name)) fail("registry", `${item.name} lists ${name} under dependencies but imports it nowhere`);
}

/*
 * Class names that a class merger does not know. cn("h-control", "h-9") keeps
 * both and the wrong one wins, so a className on the component does nothing.
 */
const UNMERGEABLE = /(?<![\w-])(?:(?:min-|max-)?[hw]|size)-(?:control|row|nav)(?![\w-])|(?<![\w-])rounded(?:-[trblse]{1,2})?-(?:card|composer|pill)(?![\w-])|(?<![\w-])shadow-(?:card|float|pop|nav)(?![\w-])/g;
for (const dir of ["components/ui", "components/blocks", "components/screens"])
  for (const file of readdirSync(join(root, dir)))
    for (const [name] of read(`${dir}/${file}`).matchAll(UNMERGEABLE))
      fail("classes", `${dir}/${file} uses ${name}, which className cannot override. Write h-(--control), rounded-full, rounded-(--card-radius) or shadow-(--elev-card)`);

for (const dir of ["components/ui", "components/blocks", "components/screens", "components/icons", "components/icons/sounds"])
  for (const file of readdirSync(join(root, dir)).filter((name) => /\.tsx?$/.test(name)))
    if (!registered.has(`${dir}/${file}`)) fail("registry", `${dir}/${file} is not in registry.json`);
for (const file of readdirSync(join(root, "public/r")))
  if (file.endsWith(".json") && file !== "registry.json" && !items.has(file.replace(/\.json$/, "")))
    fail("registry", `public/r/${file} has no item in registry.json`);

/* Components: registry, catalog, demos, details and examples. */
const componentNames = COMPONENTS.map((c) => c.name);
duplicates("components", "lib/catalog.ts", componentNames);
same("components", "lib/catalog.ts", componentNames, "registry.json (registry:ui)", registry.items.filter((i) => i.type === "registry:ui").map((i) => i.name));
same(
  "components",
  "lib/catalog.ts",
  componentNames,
  "docs/demos/index.tsx",
  objectKeys("docs/demos/index.tsx", "const DEMOS"),
);

same("details", "lib/catalog.ts", componentNames, "docs/example.tsx", objectKeys("docs/example.tsx", "const EXAMPLES"));

const ui = new Set(filesIn("components/ui"));
for (const name of componentNames) {
  const details = componentDetails(name);
  if (!details) {
    fail("details", `${name} has no guide in lib/details/`);
    continue;
  }
  const count = details.examples.length;
  if (count < 2 || count > 4) fail("details", `${name} has ${count} examples, it needs two to four`);
  if (!existsSync(join(root, "docs/examples", `${name}.tsx`))) fail("details", `docs/examples/${name}.tsx is missing`);
  else for (const { id } of details.examples) if (!exampleSource(name, id)) fail("details", `${name} lists example ${id}, which docs/examples/${name}.tsx does not export`);
  for (const related of details.related) if (!ui.has(related)) fail("details", `${name} relates to '${related}', which is not a component`);
  for (const { use } of details.avoid) if (use && !ui.has(use)) fail("details", `${name} points to '${use}', which is not a component`);
}

/* Screens: files, registry, lists and demos. What several of them share is in components/blocks and has no page of its own. */
const apps = new Set(FREE_PRODUCTS.map((p) => p.app));
const blockItems = registry.items.filter((i) => i.type === "registry:block" && !apps.has(i.name)).map((i) => i.name);
const shared = blockItems.filter((n) => !n.endsWith("-screen"));
same("blocks", "registry.json", shared, "components/blocks/", filesIn("components/blocks"));
for (const name of shared) if (!registry.items.some((item) => item.registryDependencies?.includes(`@plain-ui/${name}`))) fail("blocks", `no screen uses components/blocks/${name}.tsx`);

const screenNames = SCREENS.map((s) => s.name);
duplicates("screens", "lib/screens.ts", screenNames);
for (const name of screenNames) if (!name.endsWith("-screen")) fail("screens", `${name} does not end in -screen`);
same("screens", "lib/screens.ts", screenNames, "components/screens/", filesIn("components/screens"));
same("screens", "lib/screens.ts", screenNames, "registry.json", blockItems.filter((n) => n.endsWith("-screen")));
same("screens", "lib/screens.ts", screenNames, "docs/screen-demos/index.tsx", objectKeys("docs/screen-demos/index.tsx", "const DEMOS"));

/*
 * The logo: drawn once, in components/blocks/plain-mark.tsx. Every screen that takes a logo is shown with it.
 */
for (const name of screenNames) {
  const screen = read(`components/screens/${name}.tsx`);
  const demo = read(`docs/screen-demos/${name}.tsx`);
  const given = [...demo.matchAll(/\blogo(?:=\{|: )\s*(<\w*|\w+)/g)].map((m) => m[1]);
  for (const one of given) if (!/^<Plain(Mark|Tile)$/.test(one)) fail("logo", `the demo of ${name} has a logo of its own, use PlainMark from components/blocks/plain-mark.tsx`);
  if (/^ {2}logo\?: /m.test(screen) && !given.length) fail("logo", `the demo of ${name} gives no logo, use PlainMark from components/blocks/plain-mark.tsx`);
  if ([MARK.body, MARK.small.body].some((path) => screen.includes(path) || demo.includes(path))) fail("logo", `${name} has a copy of the logo, use PlainMark from components/blocks/plain-mark.tsx`);
}

/* Products: every file of one ships, every part is listed and has a demo, and the app brings all of them. */
for (const { name } of FREE_PRODUCTS) if (!read(`components/${name}/ui/mark.tsx`).includes("<PlainMark ")) fail("logo", `components/${name}/ui/mark.tsx draws a logo of its own, use PlainMark from components/blocks/plain-mark.tsx`);
for (const product of FREE_PRODUCTS) {
  const parts = productParts(product).map((part) => part.name);
  duplicates("products", `lib/product-${product.name}.ts`, parts);
  const own = registry.items.filter((i) => i.name.startsWith(`${product.name}-`) && i.name !== product.app).map((i) => i.name);
  same("products", `lib/product-${product.name}.ts`, [...parts, `${product.name}-look`], "registry.json", own);
  /* A large product keeps the demos of its bigger areas in files of their own, such as parley-team.tsx. */
  const areas = readdirSync(join(root, "docs/product-demos")).filter((file) => file.startsWith(`${product.name}-`) && read(`docs/product-demos/${file}`).includes("_DEMOS: Demos"));
  const demos = areas.flatMap((file) => objectKeys(`docs/product-demos/${file}`, `export const ${file.slice(product.name.length + 1, -4).toUpperCase().replaceAll("-", "_")}_DEMOS`));
  same("products", `lib/product-${product.name}.ts`, parts, `docs/product-demos/${product.name}.tsx`, [...objectKeys(`docs/product-demos/${product.name}.tsx`, "const DEMOS"), ...demos]);
  same("products", "registry.json", own.map((name) => `@plain-ui/${name}`), product.app, (items.get(product.app)?.registryDependencies ?? []).filter((dep) => dep.startsWith(`@plain-ui/${product.name}-`)));
  for (const dir of [`components/${product.name}`, `preview/app/${product.name}`])
    for (const file of readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })) {
      const path = `${dir}/${file.replaceAll("\\", "/")}`;
      if (!/\.tsx?$/.test(path)) continue;
      if (!registered.has(path)) fail("products", `${path} is not in registry.json`);
      for (const [name] of read(path).matchAll(UNMERGEABLE)) fail("classes", `${path} uses ${name}, which className cannot override`);
    }
}

/* Icons: the four places AGENTS.md names. */
const iconNames = ICONS.map((i) => i.name as string);
duplicates("icons", "lib/icons.ts", iconNames);
same("icons", "lib/icons.ts", iconNames, "components/icons/", filesIn("components/icons").filter((f) => f !== "icon" && !f.startsWith("icon-")));
same("icons", "lib/icons.ts", iconNames, "docs/icon-drawings.ts", objectKeys("docs/icon-drawings.ts", "export const DRAWINGS"));
same(
  "icons",
  "lib/icons.ts",
  iconNames.map((n) => `icon-${n}`),
  "registry.json",
  registry.items.filter((i) => i.name.startsWith("icon-")).map((i) => i.name),
);
same(
  "icons",
  "lib/icons.ts",
  iconNames.map((n) => `components/icons/${n}.tsx`),
  "the icons item in registry.json",
  /* It holds the files themselves, so installing every icon is one request and not one for each. */
  (items.get("icons")?.files ?? []).map((f) => f.path),
);

/* Design tokens: every token the design system pages name is in tokens.css. */
const tokensCss = read("registry/plain/tokens.css");
const defined = new Set([...tokensCss.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]));
for (const token of [
  ...COLOUR_GROUPS.flatMap((g) => g.tokens.map((t) => t.token)),
  ...DENSITY.map((d) => d.token),
  ...SHADOWS.map((s) => s.token),
  ...DURATIONS.map((d) => d.token),
  ...EASINGS.map((e) => e.token),
])
  if (!defined.has(token)) fail("tokens", `lib/design-tokens.ts names ${token}, which registry/plain/tokens.css does not define`);

/* The colours the pages print are the ones in tokens.css, in both modes. */
const [lightCss, darkCss] = [tokensCss.slice(tokensCss.indexOf(":root,\n.light {"), tokensCss.indexOf("\n.dark {")), tokensCss.slice(tokensCss.indexOf("\n.dark {"))];
function valueOf(css: string, token: string): string | undefined {
  const value = css.match(new RegExp(`^\\s*${token}:\\s*([^;]+);`, "m"))?.[1];
  const other = value?.match(/^var\((--[a-z0-9-]+)\)$/)?.[1];
  return other ? valueOf(css, other) : value;
}
for (const { token, light, dark } of COLOUR_GROUPS.flatMap((g) => g.tokens)) {
  if (valueOf(lightCss, token) !== light) fail("tokens", `lib/design-tokens.ts says ${token} is ${light} in light, tokens.css says ${valueOf(lightCss, token)}`);
  if (valueOf(darkCss, token) !== dark) fail("tokens", `lib/design-tokens.ts says ${token} is ${dark} in dark, tokens.css says ${valueOf(darkCss, token)}`);
}

/* Version: package.json, KIT_VERSION and the newest release are the same version, or 0.0.0 before the first one. Reading the notes and releases checks each file. */
const pkgVersion: string = JSON.parse(read("package.json")).version;
if (pkgVersion !== KIT_VERSION) fail("version", `package.json has ${pkgVersion} but lib/site.ts KIT_VERSION is ${KIT_VERSION}`);
try {
  readNotes();
  const latest = readReleases()[0]?.version ?? UNRELEASED;
  if (latest !== KIT_VERSION) fail("version", `the newest release is ${latest} but lib/site.ts KIT_VERSION is ${KIT_VERSION}`);
} catch (error) {
  fail("changelog", (error as Error).message);
}

/* References: what a screen was measured on is private, so nothing here credits a product for a look. A line break or a comment star can sit between the words. */
const CREDIT = /\bstudied[\s*]+from\b|\binspired[\s*]+by\b|\bmodelled[\s*]+(?:on|after)\b|\bdocs\/research\b/i;
const TEXT = /\.(?:tsx?|mjs|css|md|json|html)$/;
for (const place of ["components", "docs", "lib", "preview", "registry", "tests", ".changes", ".claude", ".github", "registry.json", ...readdirSync(root).filter((f) => f.endsWith(".md") && f !== "CODE_OF_CONDUCT.md")]) {
  if (!existsSync(join(root, place))) continue;
  const files = TEXT.test(place) ? [place] : readdirSync(join(root, place), { recursive: true, encoding: "utf8" }).filter((f) => TEXT.test(f)).map((f) => `${place}/${f}`);
  for (const file of files) {
    const found = read(file).match(CREDIT)?.[0];
    if (found) fail("references", `${file} says "${found.replace(/[\s*]+/g, " ")}". Keep what a screen was measured on in the private files`);
  }
}

/* The one line under a title: `summary`, or a `description` that is short enough. */
const LINE_WORDS = 12;
type Line = { name: string; summary?: string; description: string };
const lines: [string, Line[]][] = [
  ["lib/catalog.ts", COMPONENTS],
  ["lib/screens.ts", SCREENS],
  ...FREE_PRODUCTS.map((product): [string, Line[]] => [`lib/product-${product.name}.ts`, [product, ...productParts(product), ...product.flows.map((flow) => ({ name: flow.id, description: flow.text }))]]),
];
for (const [file, items] of lines)
  for (const { name, summary, description } of items) {
    const count = (summary ?? description).split(/\s+/).length;
    if (count > LINE_WORDS) fail("length", `the line of '${name}' in ${file} has ${count} words. Write a summary of at most ${LINE_WORDS}`);
  }

/* README: the counts it states by hand. */
for (const [kind, file, names] of [
  ["components", "lib/catalog.ts", componentNames],
  ["icons", "lib/icons.ts", iconNames],
] as const) {
  const said = read("README.md").match(new RegExp(`\\*\\*(\\d+) ${kind}\\.\\*\\*`))?.[1];
  if (Number(said) !== names.length) fail("readme", `README.md says ${said ?? "no number of"} ${kind} but ${file} has ${names.length}`);
}

if (problems.length) {
  console.error(`Consistency check failed with ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `Consistency check passed: version ${KIT_VERSION}, ${registry.items.length} registry items, ${componentNames.length} components, ${screenNames.length} screens, ${FREE_PRODUCTS.length} product, ${iconNames.length} icons.`,
);

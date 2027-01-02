/*
 * Makes the site ready for Cloudflare: pnpm build:cloudflare.
 *
 * 1. next build, with PLAIN_STATIC=1, writes every page to out/.
 * 2. This adds what the Next.js server does elsewhere: the markdown pages, the
 *    search list, llms.txt, the redirects and the headers.
 * 3. The files of the icons, of the parts of a product and of the gradients are put into packs, so thousands fit.
 * 4. The MCP server is bundled into .cloudflare/, with the sources it prints.
 *
 * docs/CLOUDFLARE.md says how to run and publish it.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { gzip as gzipWithCallback } from "node:zlib";

import { build, type Plugin } from "esbuild";

import { drawingOf, drawingsOf } from "../components/docs/icon-outlines";
import nextConfig from "../next.config";
import { componentMarkdown, llmsText, screenMarkdown } from "../lib/agent";
import { NOTIFY } from "../lib/accounts";
import { addressOf } from "../lib/addresses";
import { cardFiles } from "../lib/cards";
import { COMPONENTS } from "../lib/catalog";
import { docMarkdown, llmsFullText } from "../lib/docs-markdown";
import { GRADIENTS } from "../lib/gradients";
import { PAGES } from "../lib/pack-pages";
import { DESIGN_PAGES, DOC_PAGES } from "../lib/pages";
import { packOf, writePack } from "../lib/packs";
import { PRO_COMPONENTS, PRO_PRODUCTS, PRO_SCREENS } from "../lib/pro";
import { SKILLS } from "../lib/skills";
import { ALL_ICONS } from "../lib/all-icons";
import { ICONS, ICON_CATEGORIES } from "../lib/icons";
import { highlighted } from "../lib/highlight";
import { iconMarkdown } from "../lib/icon-markdown";
import { docsSearch } from "../lib/docs-search";
import { shapesOfIcons } from "../lib/icon-shapes";
import { itemData, partsData } from "../lib/item-data";
import { SOURCES, sourceOf } from "@/lib/item-source";
import { library } from "../lib/library";
import { LISTED } from "../lib/listed-icons";
import { moreFile } from "../lib/more-data";
import { iconsZip } from "../lib/icons-zip";
import { SCREENS } from "../lib/screens";
import { CHANGELOG, IS_PREVIEW } from "../lib/site";
import { wholeScreen } from "../lib/whole-screen";

/* On several cores at once, because the icons are over a gigabyte. */
const gzip = promisify(gzipWithCallback);

const OUT = "out";
const WORKER = ".cloudflare";

/** What Cloudflare allows on the free plan. */
const MAX_FILES = 20_000;
/** The build stops here, so there is time to act before Cloudflare refuses one. */
const FILE_LIMIT = 19_500;
const MAX_FILE_MB = 25;

type Redirect = { source: string; destination: string; permanent?: boolean };

/** `/a/:name(x|y)` is one line for x and one for y, and `:path*` is a splat. */
export function redirectLines(redirects: Redirect[]) {
  return redirects.flatMap(({ source, destination, permanent }) => {
    const choice = /:(\w+)\(([\w|-]+)\)/.exec(source);
    const pairs = choice
      ? choice[2].split("|").map((value) => [source.replace(choice[0], value), destination.replaceAll(`:${choice[1]}`, value)])
      : [[source.replace(/:\w+\*$/, "*"), destination]];
    return pairs.map(([from, to]) => {
      if (/[():]/.test(from) || to.includes(":")) throw new Error(`_redirects can't say ${source}. Write it another way in next.config.ts.`);
      return `${from} ${to} ${permanent ? 308 : 307}`;
    });
  });
}

function write(path: string, text: string) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

function markdown() {
  const pages = [
    ["components", COMPONENTS, componentMarkdown],
    ["screens", SCREENS, screenMarkdown],
    ["icons", ALL_ICONS, iconMarkdown],
  ] as const;
  for (const [section, items, print] of pages) {
    for (const { name } of items) {
      const text = print(name);
      if (!text) throw new Error(`${section}/${name} has no markdown`);
      write(`${section}/${name}.md`, text);
    }
  }
  for (const { href } of [...DOC_PAGES, ...DESIGN_PAGES]) {
    const text = docMarkdown(href);
    if (!text) throw new Error(`${href} has no markdown`);
    write(`${href.slice(1)}.md`, text);
  }
}

/** Fewer pages than this are not worth a rule. Cloudflare reads 100 rules with a pattern. */
const MANY = 20;

/*
 * Next writes the frame and the sidebar of a page as files next to it, for the links that
 * lead there. Every page of a kind gets the same ones, thousands of files in all. Where
 * they are the same to the byte, one stays, and a rule sends the address of each page to it.
 */
export function shareParts(out: string) {
  const kinds = new Map<string, string[]>();
  for (const file of readdirSync(out, { recursive: true, encoding: "utf8" }).map((path) => path.replaceAll("\\", "/"))) {
    const [name, ...folders] = file.split("/").reverse();
    if (folders.length < 2 || !/^__next\..*\.txt$/.test(name) || name === "__next._tree.txt" || name.endsWith(".__PAGE__.txt")) continue;
    const kind = `/${folders.at(-1)}${folders.slice(1).map((_, at) => `/:p${at}`).join("")}/${name}`;
    kinds.set(kind, [...(kinds.get(kind) ?? []), file]);
  }
  const rules: string[] = [];
  for (const [kind, files] of kinds) {
    if (files.length < MANY) continue;
    const hashes = new Set(files.map((file) => createHash("sha256").update(readFileSync(join(out, file))).digest("hex")));
    if (hashes.size > 1) continue;
    const kept = `parts/${[...hashes][0].slice(0, 16)}.txt`;
    mkdirSync(join(out, "parts"), { recursive: true });
    renameSync(join(out, files[0]), join(out, kept));
    for (const file of files.slice(1)) rmSync(join(out, file));
    rules.push(`${kind} /${kept} 200`);
  }
  return rules;
}

type Header = { key: string; value: string };

/** What every answer of the site is sent with. */
async function everyHeader(): Promise<Header[]> {
  const everywhere = (await nextConfig.headers!()).find((rule) => rule.source === "/:path*")!.headers;
  return IS_PREVIEW ? [...everywhere, { key: "X-Robots-Tag", value: "noindex" }] : everywhere;
}

const canonical = (section: string, name: string) => ({ key: "Link", value: `<${addressOf(`/${section}/${name}`)}>; rel="canonical"` });

/* What a file is, by its ending. The pictures of shared links have none. */
const TYPES = { mp3: "audio/mpeg", avif: "image/avif", html: "text/html; charset=utf-8", txt: "text/plain; charset=utf-8", md: "text/markdown; charset=utf-8", json: "application/json" };
const PICTURE = /(^|\/)opengraph-image[^/.]*$/;

/* Moves the files of the pages there are thousands of into packs. The headers go in with each file, because _headers is only for files that are sent as they are. */
export async function packPages(out: string, everywhere: Header[]) {
  const packs = new Map<string, { path: string; file: string }[]>();
  for (const folder of ["icons", "products", "r", "api/items/icon", "icon-sounds", "gradients", "api/items/gradient", "thumbs"]) {
    for (const entry of readdirSync(join(out, folder), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const file = join(entry.parentPath, entry.name);
      const path = `/${relative(out, file).replaceAll("\\", "/")}`.replace(/\.html$/, "");
      const pack = packOf(path);
      if (!pack) continue;
      packs.set(pack, [...(packs.get(pack) ?? []), { path, file }]);
    }
  }
  /* One pack after another, so only the files of one are in memory. */
  for (const [pack, members] of packs) {
    const files = await Promise.all(
      members.map(async ({ path, file }) => {
        const bytes = readFileSync(file);
        const type = PICTURE.test(path) ? "image/png" : path.startsWith("/api/") ? TYPES.json : TYPES[extname(file).slice(1) as keyof typeof TYPES];
        if (!type) throw new Error(`packPages doesn't know what ${file} is`);
        const headers = Object.fromEntries(everywhere.map(({ key, value }) => [key, value]));
        Object.assign(headers, { "Content-Type": type, "Cache-Control": "public, max-age=0, must-revalidate", ETag: `"${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}"` });
        if (path.endsWith(".md")) headers.Link = canonical("icons", path.slice("/icons/".length, -".md".length)).value;
        const zipped = type !== "image/png" && type !== TYPES.mp3 && type !== TYPES.avif;
        return { path, bytes: zipped ? await gzip(bytes) : bytes, gzip: zipped, headers };
      }),
    );
    mkdirSync(dirname(join(out, pack)), { recursive: true });
    writeFileSync(join(out, pack), writePack(files));
    for (const { file } of members) rmSync(file);
  }
}

/* The headers of next.config.ts that have no pattern are for every path. The rest are said again here, in Cloudflare's words. */
export function headers(files: string[], everywhere: Header[]) {
  const lines = (path: string, values: Header[]) => [path, ...values.map(({ key, value }) => `  ${key}: ${value}`)].join("\n");
  const type = (value: string) => [{ key: "Content-Type", value }];
  /* Nothing else says what the pictures of shared links are. */
  const pictures = new Set(files.filter((file) => PICTURE.test(file)).map((file) => `/${file}`.replace(/^\/(\w+)\/[^/]+\//, "/$1/:name/")));
  return [
    lines("/*", everywhere),
    lines("/_next/static/*", [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]),
    ...["pro", "home", "shots", "people", "photos", "skill-pictures", "thumbs", "changelog"].map((folder) => lines(`/${folder}/*`, [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }])),
    ...["components", "screens", "docs", "design-system"].map((section) => lines(`/${section}/:name.md`, [...type(TYPES.md), canonical(section, ":name")])),
    ...["docs", "design-system"].map((section) => lines(`/${section}.md`, [...type(TYPES.md), { key: "Link", value: `<${addressOf(`/${section}`)}>; rel="canonical"` }])),
    lines("/api/library", type("application/json")),
    lines("/api/more", type("application/json")),
    lines("/api/icon-shapes", type("application/json")),
    lines("/api/docs-search", type("application/json")),
    lines("/api/cards/*", type("application/json")),
    lines("/api/icons/*", type("application/json")),
    lines("/api/items/*", type("application/json")),
    lines("/api/source/*", type(TYPES.txt)),
    ...[...pictures].map((path) => lines(path, type("image/png"))),
  ].join("\n\n");
}

/*
 * A Worker that slept runs all of its code before it answers anything, also for the page of an
 * icon or a question about an account. So what the build can work out goes in finished: the
 * pages in packs as a list, and each drawing as text that is read when its icon is asked for.
 *
 * The MCP server itself still starts with the rest. The start has a limit of its own, a second, and
 * an import() inside a request would put it on the first one to /mcp, which may take 10 ms.
 */
const FINISHED: Record<string, () => string> = {
  "lib/pack-pages.ts": () => `export const PAGES = ${JSON.stringify(PAGES)};`,
  "lib/pro-components.ts": () => `export const isProComponent = (name) => ${JSON.stringify(PRO_COMPONENTS.map(({ name }) => name))}.includes(name);`,
  "components/docs/icon-outlines.ts": () => `
    const drawn = ${JSON.stringify(Object.fromEntries(ICONS.map(({ name }) => [name, JSON.stringify(drawingOf(name).drawing)])))};
    export const drawingOf = (name) => ({ drawing: JSON.parse(drawn[name]) });`,
};
const finished: Plugin = {
  name: "finished",
  setup({ onLoad, onResolve }) {
    onLoad({ filter: /\.ts$/ }, ({ path }) => {
      const make = FINISHED[relative(process.cwd(), path).replaceAll("\\", "/")];
      return make && { contents: make(), loader: "js" };
    });
    /* Only llms.txt needs what Pro holds, and that is a file. Without this its lists come along unused. */
    onResolve({ filter: /^@\/lib\/(?:pro|gradients)$/ }, ({ path }) => ({ path: join(process.cwd(), `${path.slice(2)}.ts`), sideEffects: false }));
  },
};

/** Bundles the Worker, and says which files are in it. */
export async function worker(to = WORKER) {
  rmSync(to, { recursive: true, force: true });
  const { metafile } = await build({
    entryPoints: ["cloudflare-worker.ts"],
    outfile: join(to, "worker.js"),
    plugins: [finished],
    metafile: true,
    bundle: true,
    minify: true,
    format: "esm",
    platform: "node",
    target: "es2024",
    jsx: "automatic",
    conditions: ["workerd", "worker", "browser"],
    define: {
      "process.env.NODE_ENV": '"production"',
      ...Object.fromEntries(["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_PREVIEW", "NEXT_PUBLIC_ACCOUNTS", "NEXT_PUBLIC_DOCS_URL", "NEXT_PUBLIC_ICONS_URL"].map((name) => [`process.env.${name}`, JSON.stringify(process.env[name] ?? "")])),
    },
  });
  /* MCP shows the sound control. The encoded clips belong in the registry, not the Worker. */
  for (const folder of ["components/ui", "components/blocks", "components/screens", "components/icons"]) {
    cpSync(folder, join(to, folder), { recursive: true, filter: (path) => path !== join("components", "icons", "sounds") });
  }
  for (const file of nextConfig.outputFileTracingIncludes!["/mcp"].filter((file) => /^\.\/lib|\.css$/.test(file))) {
    if (file.includes("*")) cpSync("lib", join(to, "lib"), { recursive: true, filter: (path) => path === "lib" || /^lib[/\\][^/\\]+\.tsx?$/.test(path) });
    else cpSync(file, join(to, file));
  }
  return Object.values(metafile.outputs).flatMap(({ inputs }) => Object.keys(inputs));
}

async function main() {
  if (!process.argv.includes("--skip-next")) {
    const next = spawnSync("pnpm", ["exec", "next", "build"], { stdio: "inherit", env: { ...process.env, PLAIN_STATIC: "1" } });
    if (next.status !== 0) process.exit(next.status ?? 1);
  }
  /* An export writes a page that is off as a file, which would answer 200. */
  if (!IS_PREVIEW && process.env.NEXT_PUBLIC_ACCOUNTS !== "1") for (const page of ["account", "signin", "welcome"]) for (const file of [page, `${page}.html`, `${page}.txt`]) rmSync(join(OUT, file), { recursive: true, force: true });
  /* The page to leave the list stays in notify/, for who is on it already. */
  if (!NOTIFY) for (const file of ["notify.html", "notify.txt"]) rmSync(join(OUT, file), { recursive: true, force: true });
  if (!CHANGELOG) for (const file of ["docs/changelog", "docs/changelog.html", "docs/changelog.txt"]) rmSync(join(OUT, file), { recursive: true, force: true });
  markdown();
  write("api/library", JSON.stringify(library()));
  write("api/more", JSON.stringify(moreFile(library())));
  write("api/icon-shapes", JSON.stringify(shapesOfIcons()));
  write("api/docs-search", JSON.stringify(docsSearch()));
  for (const [name, file] of cardFiles(library())) write(`api/cards/${name}`, JSON.stringify(file));
  for (const { id } of ICON_CATEGORIES) write(`api/icons/${id}`, JSON.stringify(drawingsOf(id)));
  write("api/icons/all", JSON.stringify(LISTED));
  mkdirSync(join(OUT, "downloads"), { recursive: true });
  writeFileSync(join(OUT, "downloads/plain-icons.zip"), iconsZip());
  for (const name of SOURCES.keys()) write(`api/source/${name}`, await highlighted(sourceOf(name)!));
  for (const { name } of SCREENS) write(`r/${name}.json`, JSON.stringify(wholeScreen(name)));
  for (const { name } of [...COMPONENTS, ...PRO_COMPONENTS]) write(`api/items/component/${name}`, JSON.stringify(await itemData("component", name, highlighted)));
  for (const { name } of [...SCREENS, ...PRO_SCREENS]) write(`api/items/screen/${name}`, JSON.stringify(await itemData("screen", name, highlighted)));
  for (const { name } of ALL_ICONS) write(`api/items/icon/${name}`, JSON.stringify(await itemData("icon", name, highlighted)));
  for (const { name } of GRADIENTS) write(`api/items/gradient/${name}`, JSON.stringify(await itemData("gradient", name, highlighted)));
  for (const { id } of SKILLS) write(`api/items/skill/${id}`, JSON.stringify(await itemData("skill", id, highlighted)));
  for (const { slug } of PRO_PRODUCTS) write(`api/items/product/${slug}`, JSON.stringify(partsData(slug)));
  write("llms.txt", llmsText());
  write("llms-full.txt", llmsFullText());
  write("_redirects", `${[...redirectLines(await nextConfig.redirects!()), ...shareParts(OUT)].join("\n")}\n`);
  const everywhere = await everyHeader();
  await packPages(OUT, everywhere);
  const entries = readdirSync(OUT, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  const files = entries.map((entry) => join(entry.parentPath, entry.name).slice(OUT.length + 1).replaceAll("\\", "/"));
  write("_headers", `${headers(files, everywhere)}\n`);
  await worker();
  const big = files.filter((file) => statSync(join(OUT, file)).size > MAX_FILE_MB * 1024 * 1024);
  if (big.length > 0) throw new Error(`Cloudflare takes no file over ${MAX_FILE_MB} MB: ${big.join(", ")}`);
  if (files.length > FILE_LIMIT) throw new Error(`${files.length} files, over our limit of ${FILE_LIMIT}. Cloudflare takes ${MAX_FILES} for free. docs/CLOUDFLARE.md says what makes them`);
  console.log(`Ready for Cloudflare: ${files.length} of ${FILE_LIMIT} files in ${OUT}/, and the MCP server in ${WORKER}/`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

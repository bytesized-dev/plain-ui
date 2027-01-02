/*
 * Checks how much JavaScript each page downloads before it works: the scripts
 * its built HTML asks for, gzipped, with the code of a demo on the page. It
 * also checks the styles, because nothing shows until they are here. Run
 * pnpm build first. What the browser fetches ahead for the next page is not
 * counted.
 *
 * The limits stop a page from growing by accident. The goal is where the site is
 * going. docs/TARGETS.md explains both.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

import { NOTIFY } from "../lib/accounts";
import { CHANGELOG } from "../lib/site";

const GOAL = 200;

/** KB for every page under an address, or for one page alone when it ends with $. The first match counts. Lower one when its pages get smaller. docs/TARGETS.md says when to bring them closer. */
const LIMITS: [address: string, kb: number][] = [
  /* Radix 1.10 adds about 7 KB to every page with a popup, and a person who installs a part gets that version. */
  ["/components/", 335],
  /* The moves of the icon families come with every icon, which is 0.5 to 0.7 KB on each of these pages. */
  ["/blocks/", 265],
  /* "More like this" opens in the view of a screen. Its list loads later, and the way from one to the next and back is 1.7 KB here. */
  ["/screens/", 292],
  ["/view/", 365],
  /* A whole app for one page, only in the normal build. Its website shares files with it, which the bundler cuts in other places since. */
  ["/parley", 377],
  /* A component's demo and examples alone, for trying it, only in the normal build. */
  ["/demo/", 345],
  ["/try/", 200],
  ["/icons/", 275],
  ["/icons", 267],
  /* The landing page draws the light, the glass and the machine by itself, with no 3D library. */
  /* Here and below, 1 KB is the way through "More like this", which every list whose cards open needs so that Back finds each step. */
  ["/$", 309],
  ["/", 288],
];

/** The same for styles. Only /view has the classes of the screens and the blocks (app/site.css). */
const STYLE_LIMITS: [address: string, kb: number][] = [
  ["/view/", 195],
  /* The free forms app and its parts run in the normal build only, with every class they need. */
  ["/parley", 195],
  ["/parts/", 195],
  ["/demo/", 195],
  /* The landing page, Pro and Pricing have a look of their own (landing.css, landing-machine.css and sales.css), which no other page loads. */
  ["/$", 58],
  ["/pro$", 57],
  ["/pricing$", 57],
  ["/", 48],
];

const PAGES = ".next/server/app";

if (!existsSync(PAGES)) {
  console.error(`${PAGES} is missing. Run pnpm build first.`);
  process.exit(1);
}

const sizes = new Map<string, number>();
function size(chunk: string) {
  const known = sizes.get(chunk);
  if (known !== undefined) return known;
  const bytes = gzipSync(readFileSync(join(".next", chunk))).length;
  sizes.set(chunk, bytes);
  return bytes;
}

/** Every script the page runs or preloads. Browsers that know modules skip the noModule one. */
function scripts(html: string) {
  const tags = html.match(/<(?:script|link)\b[^>]*>/g) ?? [];
  return new Set(tags.filter((tag) => !/\bnomodule\b/i.test(tag)).flatMap((tag) => tag.match(/static\/chunks\/[^"?]+\.js/) ?? []));
}

/** Every stylesheet the page waits for. */
function styles(html: string) {
  const tags = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*>/g) ?? [];
  return new Set(tags.flatMap((tag) => tag.match(/static\/chunks\/[^"?]+\.css/) ?? []));
}

const total = (chunks: Set<string>) => [...chunks].reduce((sum, chunk) => sum + size(chunk), 0) / 1024;

const pages = readdirSync(PAGES, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  /* It answers 404 until the first release, and such a page has no styles of its own. */
  .filter((file) => CHANGELOG || file !== "docs/changelog.html")
  /* The same once Pro is on sale: the page to hear about it answers 404. */
  .filter((file) => NOTIFY || file !== "notify.html")
  /* Not pages people open: the empty shell of a dynamic page, [name].html, and Next's own, such as _not-found.html. */
  .filter((file) => file.endsWith(".html") && !file.includes("[") && !file.startsWith("_"))
  .map((file) => {
    const address = `/${file.slice(0, -".html".length)}`.replace(/^\/index$/, "/");
    const html = readFileSync(join(PAGES, file), "utf8");
    const code = scripts(html);
    const looks = styles(html);
    return { address, scripts: code.size, kb: total(code), sheets: looks.size, styleKb: total(looks) };
  });

const limitOf = (limits: typeof LIMITS, address: string) => limits.findIndex(([start]) => (start.endsWith("$") ? address === start.slice(0, -1) : address.startsWith(start)));

const problems: string[] = [];
function check(what: string, limits: typeof LIMITS, kbOf: (page: (typeof pages)[number]) => number) {
  console.log(`KB of gzipped ${what} on first load, the largest page of each group`);
  limits.forEach(([start, limit], index) => {
    const group = pages.filter((page) => limitOf(limits, page.address) === index).sort((a, b) => kbOf(b) - kbOf(a));
    if (!group.length) return problems.push(`No built page is under ${start}, which has a limit`);
    console.log(`${kbOf(group[0]).toFixed(1).padStart(7)} of ${limit}  ${group[0].address}${group.length > 1 ? `  (${group.length} pages)` : ""}`);
    for (const page of group.filter((page) => kbOf(page) > limit)) problems.push(`${page.address} downloads ${kbOf(page).toFixed(1)} KB of ${what}. Its limit is ${limit} KB`);
  });
}
check("JavaScript", LIMITS, (page) => page.kb);
check("styles", STYLE_LIMITS, (page) => page.styleKb);
for (const page of pages.filter((page) => !page.scripts)) problems.push(`${page.address} has no scripts, so this check can no longer read the built pages`);
for (const page of pages.filter((page) => !page.sheets)) problems.push(`${page.address} has no stylesheet, so this check can no longer read the built pages`);
console.log(`${pages.filter((page) => page.kb <= GOAL).length} of ${pages.length} pages are within the goal of ${GOAL} KB.`);

if (process.env.PLAIN_QUICK_BUILD === "1") console.log("A quick build, so only a few pages of each long list are measured.");

if (problems.length) {
  console.error(`\n${problems.map((p) => `- ${p}`).join("\n")}\n\nMake it smaller, or say in the pull request why the limit in scripts/check-size.ts has to go up.`);
  process.exit(1);
}

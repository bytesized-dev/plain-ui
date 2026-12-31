/*
 * Makes a picture for the changelog, in light and dark, from real pictures of Plain:
 *
 *   pnpm changelog:picture new-board wallpaper-board-screen           one thing, large
 *   pnpm changelog:picture tables data-grid log-view json-tree        two or three, side by side
 *   pnpm changelog:picture launch ai-assistant-app booking-app ...   six, nine or sixteen, as a wall
 *   pnpm changelog:picture icons /icons                               a page of the site, which has to run
 *   pnpm changelog:picture icons /icons --from 180                   the same, from that far under its top
 *   pnpm changelog:picture icons /icons --url http://localhost:4000
 *
 * A product is named as in its address. Everything else is named as its picture in public/shots, public/pro or public/thumbs. Of a thing with one
 * mode, both pictures show that one. The files go to public/changelog.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { chromium, type Browser } from "@playwright/test";
import sharp from "sharp";

import { library } from "@/lib/library";
import type { Mode } from "@/lib/look";
import { pictureFiles } from "@/lib/releases";

import { HIDE, siteUrl } from "./pictures";

const args = process.argv.slice(2);
const URL = siteUrl(args, 3000);
const from = args.indexOf("--from");
const FROM = from < 0 ? 0 : Number(args.splice(from, 2)[1]);
const [name, ...things] = args;
const SIZE = { width: 1600, height: 1000 };
/* The page, a quiet surface and a line of the site, in each mode. */
const COLOURS = { light: { stage: "#f4f4f4", line: "#00000014" }, dark: { stage: "#121212", line: "#ffffff1f" } };

/* A product is shown by its cover. */
const COVERS = new Map(library().flatMap(({ kind, href, thumb }) => (kind === "product" && thumb ? [[href.replace("/products/", ""), thumb.name]] : [])));

function fileOf(asked: string, mode: Mode) {
  const thing = COVERS.get(asked) ?? asked;
  const other = mode === "light" ? "dark" : "light";
  const places = [mode, other].flatMap((look) => ["shots", "pro", "thumbs"].map((folder) => `public/${folder}/${thing}-${look}.avif`));
  const file = places.find((place) => existsSync(place));
  if (!file) throw new Error(`There is no picture of ${thing} in public/shots, public/pro or public/thumbs.`);
  return file;
}

async function stage(browser: Browser, mode: Mode) {
  const { stage, line } = COLOURS[mode];
  const pictures = await Promise.all(things.map(async (thing) => `data:image/png;base64,${(await sharp(readFileSync(fileOf(thing, mode))).png().toBuffer()).toString("base64")}`));
  const img = (src: string, style = "") => `<img src="${src}" style="display:block;border-radius:14px;box-shadow:0 0 0 1px ${line};${style}">`;
  const columns = pictures.length < 9 ? 2 : pictures.length < 16 ? 3 : 4;
  const wall = Array.from({ length: columns }, (_, column) => {
    const own = pictures.filter((_, n) => n % columns === column);
    /* Every second column starts higher, so no row lines up into a table. */
    return `<div style="display:grid;gap:28px;align-content:start;margin-top:${column % 2 ? -150 : 0}px">${own.map((src) => img(src, "width:100%")).join("")}</div>`;
  }).join("");
  const body =
    pictures.length === 1
      ? `<div style="padding:88px 110px 0">${img(pictures[0], "width:100%")}</div>`
      : pictures.length < 4
        ? `<div style="height:100%;display:flex;gap:28px;align-items:center;padding:0 56px">${pictures.map((src) => img(src, "min-width:0;flex:1;width:0")).join("")}</div>`
        : `<div style="display:grid;grid-template-columns:repeat(${columns},1fr);gap:28px;margin:-40px -90px">${wall}</div>`;
  const page = await browser.newPage({ viewport: SIZE });
  await page.setContent(`<body style="margin:0;height:100vh;overflow:hidden;background:${stage}">${body}</body>`);
  await page.evaluate(() => Promise.all([...document.images].map((one) => one.decode())));
  return page.screenshot();
}

/* What is in the panel of the page, without the sidebar and the bar around it. */
async function shoot(browser: Browser, mode: Mode, path: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 + FROM }, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "en-US" });
  await context.addInitScript((look) => localStorage.setItem("plain-look", look), JSON.stringify({ mode }));
  const page = await context.newPage();
  const answer = await page.goto(URL + path);
  if (!answer?.ok()) throw new Error(`${URL}${path} answers ${answer?.status()}`);
  /* The site is dark while lib/light-mode.ts is off. */
  await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), mode === "dark");
  await page.addStyleTag({ content: `${HIDE} header[data-site-bar] { visibility: hidden !important }` });
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  await page.waitForTimeout(2500);
  const box = (await page.locator("#content").boundingBox())!;
  const width = Math.min(box.width, 1280 - box.x);
  return page.screenshot({ clip: { x: box.x, y: Math.max(box.y, 0) + FROM, width, height: (width * SIZE.height) / SIZE.width } });
}

async function run() {
  if (!name || !/^[a-z0-9-]+$/.test(name) || ![1, 2, 3, 6, 9, 16].includes(things.length)) throw new Error("Use: pnpm changelog:picture <name> <thing or /address> ..., with 1, 2, 3, 6, 9 or 16 things");
  const browser = await chromium.launch();
  try {
    for (const [at, mode] of (["light", "dark"] as const).entries()) {
      const png = things[0].startsWith("/") ? await shoot(browser, mode, things[0]) : await stage(browser, mode);
      const file = join("public", pictureFiles(name)[at]);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, await sharp(png).resize(SIZE).webp({ quality: 82, effort: 5 }).toBuffer());
      console.log(file);
    }
  } finally {
    await browser.close();
  }
}

run().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});

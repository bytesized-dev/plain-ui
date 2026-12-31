/*
 * Takes a picture of every gradient of Plain Pro, and writes their names to content/pro/gradients.json.
 * Plain Pro has to run for it, because its page /gradients draws them.
 *
 *   pnpm pro:gradients                            from localhost:3001
 *   pnpm pro:gradients --url http://localhost:4000
 *   pnpm pro:gradients ember harbor               only these again
 *
 * This repository is public, so a gradient of Pro is here by its name, its surface and a picture. Its
 * colours, its props and its shader stay in Plain Pro. tests/gradients.test.ts holds it to that.
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";

import { type Browser, type Page, chromium } from "@playwright/test";
import sharp from "sharp";

import { siteUrl } from "./pictures";

const FOLDER = "public/pro/gradients";
const LIST = "content/pro/gradients.json";
const URL = siteUrl(process.argv.slice(2), 3001);

/** Named ones are taken again, and the others stay as they are. */
const ONLY = process.argv.slice(2).filter((word, at, all) => !word.startsWith("--") && all[at - 1] !== "--url");
/** How many are drawn at the same time. */
const PAGES = 4;

type Look = { name: string; surface: string };

/** The page with one gradient at a time, as wide as the stage it opens in. */
async function opened(browser: Browser) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
  await page.goto(`${URL}/gradients`);
  await page.addStyleTag({ content: "figure:not([data-now]) { display: none !important } [data-preset] { width: 1100px !important; aspect-ratio: 16 / 10 !important; border-radius: 0 !important }" });
  return page;
}

/** Both pictures come from one drawing, so a card and what it opens into are the same. */
async function take(page: Page, name: string) {
  await page.evaluate((asked) => {
    for (const figure of document.querySelectorAll("figure")) figure.toggleAttribute("data-now", !!figure.querySelector(`[data-preset="${asked}"]`));
  }, name);
  /* A canvas is empty until its gradient is drawn, which happens once it is in sight. */
  await page.waitForFunction(
    (asked) => {
      const node = document.querySelector<HTMLCanvasElement>(`[data-preset="${asked}"] canvas`)!;
      return node.width >= 2000 && node.getContext("2d")!.getImageData(node.width >> 1, node.height >> 1, 1, 1).data[3] === 255;
    },
    name,
    { polling: 250 },
  );
  const png = await page.locator(`[data-preset="${name}"] canvas`).evaluate((node: HTMLCanvasElement) => node.toDataURL("image/png"));
  const picture = sharp(Buffer.from(png.split(",")[1], "base64"));
  await Promise.all([
    picture.clone().resize({ width: 720, height: 450 }).avif({ quality: 58 }).toFile(`${FOLDER}/${name}.avif`),
    picture.clone().resize({ width: 1600, height: 1000 }).avif({ quality: 50 }).toFile(`${FOLDER}/${name}-large.avif`),
  ]);
}

async function main() {
  const browser = await chromium.launch();
  try {
    const pages = await Promise.all(Array.from({ length: PAGES }, () => opened(browser)));
    const all: Look[] = await pages[0].locator("[data-preset]").evaluateAll((all) => all.map((one) => ({ name: (one as HTMLElement).dataset.preset!, surface: (one as HTMLElement).dataset.surface! })));
    mkdirSync(FOLDER, { recursive: true });
    const waiting = all.filter(({ name }) => !ONLY.length || ONLY.includes(name));
    const count = waiting.length;
    await Promise.all(
      pages.map(async (page) => {
        for (let next = waiting.shift(); next; next = waiting.shift()) await take(page, next.name);
      }),
    );
    /* What is no longer in Plain Pro goes. */
    const files = new Set(all.flatMap(({ name }) => [`${name}.avif`, `${name}-large.avif`]));
    for (const file of readdirSync(FOLDER)) if (!files.has(file)) rmSync(`${FOLDER}/${file}`);
    writeFileSync(LIST, `${JSON.stringify(all.map(({ name, surface }) => ({ name, title: name[0].toUpperCase() + name.slice(1), surface })), null, 1)}\n`);
    console.log(`${count} of the ${all.length} gradients of Plain Pro, with their pictures.`);
  } finally {
    await browser.close();
  }
}

void main();

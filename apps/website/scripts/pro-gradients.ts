/*
 * Takes a picture of every gradient of Plain Pro, and writes their names to content/pro/gradients.json.
 * Plain Pro has to run for it, because its page /gradients draws them.
 *
 *   pnpm pro:gradients                            from localhost:3001
 *   pnpm pro:gradients --url http://localhost:4000
 *
 * This repository is public, so a gradient of Pro is here by its name, its surface and a picture. Its
 * colours, its props and its shader stay in Plain Pro. tests/gradients.test.ts holds it to that.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

import { chromium } from "@playwright/test";
import sharp from "sharp";

import { siteUrl } from "./pictures";

const FOLDER = "public/pro/gradients";
const LIST = "content/pro/gradients.json";
const URL = siteUrl(process.argv.slice(2), 3001);

async function main() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 2400 }, deviceScaleFactor: 2 });
    await page.goto(`${URL}/gradients`);
    /* Each canvas is empty until its gradient is drawn. */
    await page.waitForFunction(() => {
      const all = [...document.querySelectorAll<HTMLCanvasElement>("[data-preset] canvas")];
      return all.length > 0 && all.every((one) => one.getContext("2d")!.getImageData(one.width >> 1, one.height >> 1, 1, 1).data[3] === 255);
    });
    const read = () => page.locator("[data-preset]").evaluateAll((all) =>
      all.map((one) => ({ name: (one as HTMLElement).dataset.preset!, surface: (one as HTMLElement).dataset.surface!, png: one.querySelector("canvas")!.toDataURL("image/png") })),
    );
    const drawn = await read();
    /* Again as wide as the stage it opens in, so the dots and the threads stay as fine as they are there. */
    await page.addStyleTag({ content: "[data-preset] { width: 1100px !important; aspect-ratio: 1100 / 800 !important }" });
    await page.setViewportSize({ width: 1600, height: 1000 });
    const large: Awaited<ReturnType<typeof read>> = [];
    for (const { name } of drawn) {
      const one = page.locator(`[data-preset="${name}"]`);
      await one.scrollIntoViewIfNeeded();
      await page.waitForFunction((asked) => {
        const node = document.querySelector<HTMLCanvasElement>(`[data-preset="${asked}"] canvas`)!;
        return node.width >= 2000 && node.getContext("2d")!.getImageData(node.width >> 1, node.height >> 1, 1, 1).data[3] === 255;
      }, name);
      large.push(...(await one.evaluateAll((all) => all.map((node) => ({ name: (node as HTMLElement).dataset.preset!, surface: "", png: node.querySelector("canvas")!.toDataURL("image/png") })))));
    }
    rmSync(FOLDER, { recursive: true, force: true });
    mkdirSync(FOLDER, { recursive: true });
    for (const { name, png } of drawn) await sharp(Buffer.from(png.split(",")[1], "base64")).resize({ width: 720 }).avif({ quality: 58 }).toFile(`${FOLDER}/${name}.avif`);
    for (const { name, png } of large) await sharp(Buffer.from(png.split(",")[1], "base64")).resize({ width: 1600 }).avif({ quality: 50 }).toFile(`${FOLDER}/${name}-large.avif`);
    writeFileSync(LIST, `${JSON.stringify(drawn.map(({ name, surface }) => ({ name, title: name[0].toUpperCase() + name.slice(1), surface })), null, 1)}\n`);
    console.log(`${drawn.length} gradients of Plain Pro, with their pictures.`);
  } finally {
    await browser.close();
  }
}

void main();

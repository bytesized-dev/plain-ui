/*
 * Fills content/pro/icons.json with the icons of Plain Pro, and draws the pictures the site shows
 * of them. Plain Pro does not have to run for it.
 *
 *   pnpm pro:icons            reads ../plain-pro
 *   pnpm pro:icons <folder>   reads another checkout
 *
 * This repository is public, so an icon is here by its name, its words and a line about its motion,
 * and as pictures. Its lines, its SVG and its code stay in Plain Pro. tests/pro-icons.test.ts holds it to that.
 *
 * - public/pro/icons/<category>-<look>.avif: every icon of a category in one picture, for the lists.
 * - content/pro/icon-pictures/<name>.avif: one icon in every look, large, for its own page.
 *
 * A picture holds only how see-through each point is. The page gives it its colour, so it follows the mode.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import sharp from "sharp";

import { ICON_LOOKS, SHEET_COLUMNS, type ProIcon } from "@/lib/pro-icon-pictures";
import { proFolder } from "@/lib/pro-folder";

const LIST = "content/pro/icons.json";
const STRIPS = "content/pro/icon-pictures";
const SHEETS = "public/pro/icons";

/* An icon in a list is at most 32px, and 128px on its own page. Both twice as large, for a sharp screen. */
const IN_LIST = 64;
const ON_PAGE = 256;

type Drawn = ProIcon & { svgs: Record<string, string> };

/** What Plain Pro says about its icons, read there, with its own paths. Pure red marks what takes the accent. */
function read(folder: string): Drawn[] {
  const at = (file: string) => JSON.stringify(pathToFileURL(join(folder, file)).href);
  const code = `
    const { PRO_ICONS } = await import(${at("lib/icons-pro.ts")});
    const { iconSvg } = await import(${at("lib/icon-svg.ts")});
    const { ICON_STYLES } = await import(${at("lib/icons.ts")});
    const { findItem } = await import(${at("lib/registry.ts")});
    console.log(JSON.stringify(PRO_ICONS.map(({ name, title, category, words }) => ({
      name, title, category, words, motion: findItem("icon-" + name).description,
      svgs: Object.fromEntries(ICON_STYLES.map(({ id }) => [id, iconSvg(name, id, "#ff0000")])),
    }))));`;
  const env = { ...process.env, TSX_TSCONFIG_PATH: join(folder, "tsconfig.json") };
  return JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", code], { encoding: "utf8", cwd: folder, env, maxBuffer: 1e9 }));
}

/* The shadow under a pane of glass is black in both modes. A picture takes the colour of the text, so it would glow in dark mode. */
const SHADOW = /<g mask="url\(#[^"]*-around\)">[\s\S]*?<\/g>\s*<\/g>/;

/** One icon in one look: how see-through each point is. */
async function cell({ svgs }: Drawn, look: (typeof ICON_LOOKS)[number], size: number) {
  const accent = look === "accent-line" || look === "accent-stone";
  const svg = svgs[accent ? "accent" : look].replace(SHADOW, "").replace(' width="24" height="24"', ` width="${size}" height="${size}"`);
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== size || info.channels !== 4) throw new Error(`An icon came out ${info.width} wide, with ${info.channels} channels`);
  const seen = Buffer.alloc(size * size);
  for (let n = 0; n < seen.length; n++) {
    const [red, alpha] = [data[n * 4], data[n * 4 + 3]];
    seen[n] = !accent ? alpha : Math.round((alpha * (look === "accent-stone" ? red : 255 - red)) / 255);
  }
  return seen;
}

/** Cells next to each other, in rows, as one picture. */
function together(cells: Buffer[], size: number, columns: number) {
  const width = columns * size;
  const height = Math.ceil(cells.length / columns) * size;
  const points = Buffer.alloc(width * height * 4);
  for (const [at, one] of cells.entries()) {
    const [left, top] = [(at % columns) * size, Math.floor(at / columns) * size];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) points[((top + y) * width + left + x) * 4 + 3] = one[y * size + x];
  }
  return sharp(points, { raw: { width, height, channels: 4 } }).avif({ quality: 60 }).toBuffer();
}

async function main() {
  const folder = proFolder(process.argv[2]);
  if (!existsSync(join(folder, "lib/icons-pro.ts"))) throw new Error(`There are no icons of Plain Pro in ${folder}. Give its folder: pnpm pro:icons <folder>`);
  const icons = read(folder);
  if (!icons.length) throw new Error("Plain Pro lists no icons. Nothing was written");

  for (const path of [STRIPS, SHEETS]) {
    rmSync(path, { recursive: true, force: true });
    mkdirSync(path, { recursive: true });
  }
  const all = createHash("sha256");
  for (const [category, list] of Object.entries(Object.groupBy(icons, (icon) => icon.category)))
    for (const look of ICON_LOOKS) {
      const sheet = await together(await Promise.all(list!.map((icon) => cell(icon, look, IN_LIST))), IN_LIST, SHEET_COLUMNS);
      all.update(sheet);
      writeFileSync(join(SHEETS, `${category}-${look}.avif`), sheet);
    }
  for (let at = 0; at < icons.length; at += 8)
    await Promise.all(icons.slice(at, at + 8).map(async (icon) => writeFileSync(join(STRIPS, `${icon.name}.avif`), await together(await Promise.all(ICON_LOOKS.map((look) => cell(icon, look, ON_PAGE))), ON_PAGE, ICON_LOOKS.length))));

  /* The place of an icon in the list is its place in the picture, so both are written together. */
  const list = icons.map(({ name, title, category, words, motion }) => ({ name, title, category, words, motion }));
  writeFileSync(LIST, `${JSON.stringify({ pictures: all.digest("hex").slice(0, 8), icons: list }, null, 1)}\n`);
  console.log(`${icons.length} icons of Plain Pro, with their pictures.`);
}

void main();

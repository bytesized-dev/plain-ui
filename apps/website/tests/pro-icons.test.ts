/*
 * The icons of Plain Pro on the site. They are paid and this repository is public, so they are here by
 * name and as pictures, and never as lines, SVG or code.
 */
import { readFileSync, readdirSync } from "node:fs";

import sharp from "sharp";
import { expect, test } from "vitest";

import { find } from "@/lib/find";
import { ALL_ICONS, PRO_ICONS, findAnyIcon, isPro, relatedTo } from "@/lib/all-icons";
import { iconMarkdown } from "@/lib/icon-markdown";
import { ICONS } from "@/lib/icons";
import { library } from "@/lib/library";
import { ICON_LOOKS, SHEET_COLUMNS } from "@/lib/pro-icon-pictures";

const list: { pictures: string; icons: Record<string, string>[] } = JSON.parse(readFileSync("content/pro/icons.json", "utf8"));
/* The rows of numbers of a path, and the names of the parts a drawing is made of. */
const DRAWN = /<\/?(svg|path|g|mask)\b|[Mm]-?[\d.]+[ ,-][\d.]+[a-zA-Z-]|=>|\bimport\b.*\bfrom\b/;

test("the list has names and words of the icons of Pro, and nothing they are drawn with", () => {
  expect(list.icons.length).toBeGreaterThan(1000);
  for (const icon of list.icons) {
    expect(Object.keys(icon)).toEqual(["name", "title", "category", "words", "motion"]);
    for (const value of Object.values(icon)) {
      expect(value.length, icon.name).toBeLessThan(300);
      expect(value, icon.name).not.toMatch(DRAWN);
    }
  }
});

test("an icon of Pro has no file, no registry item and no drawing here", () => {
  const files = new Set([...readdirSync("components/icons").map((file) => file.replace(/\.tsx?$/, "")), ...readdirSync("public/r").flatMap((file) => /^icon-(.+)\.json$/.exec(file)?.[1] ?? [])]);
  const drawings = readFileSync("components/docs/icon-drawings.ts", "utf8");
  for (const { name } of PRO_ICONS) {
    expect(files).not.toContain(name);
    expect(drawings).not.toContain(`components/icons/${name}"`);
  }
});

test("every icon of Pro is in the pictures, and nothing but pictures is there", async () => {
  const strips = readdirSync("content/pro/icon-pictures");
  expect(strips.sort()).toEqual(list.icons.map(({ name }) => `${name}.avif`).sort());
  const groups = Object.entries(Object.groupBy(list.icons, (icon) => icon.category));
  expect(readdirSync("public/pro/icons").sort()).toEqual(groups.flatMap(([category]) => ICON_LOOKS.map((look) => `${category}-${look}.avif`)).sort());
  for (const [category, icons] of groups) {
    const { width, height } = await sharp(`public/pro/icons/${category}-outline.avif`).metadata();
    expect(height! / (width! / SHEET_COLUMNS), category).toBe(Math.ceil(icons!.length / SHEET_COLUMNS));
  }
  for (const file of [...strips.map((name) => `content/pro/icon-pictures/${name}`), ...readdirSync("public/pro/icons").map((name) => `public/pro/icons/${name}`)]) expect(readFileSync(file).subarray(4, 12).toString(), file).toBe("ftypavif");
});

test("every icon is listed once, and its place in the picture is its place in the list", () => {
  expect(new Set(ALL_ICONS.map(({ name }) => name)).size).toBe(ALL_ICONS.length);
  expect(ALL_ICONS.length).toBe(ICONS.length + PRO_ICONS.length);
  for (const { name, category, sheet } of PRO_ICONS) expect(list.icons.filter((icon) => icon.category === category)[sheet.at].name).toBe(name);
  /* The free ones of a category come first. */
  for (const category of new Set(ALL_ICONS.map((icon) => icon.category))) {
    const paid = ALL_ICONS.filter((icon) => icon.category === category).map(isPro);
    expect(paid, category).toEqual(paid.toSorted((a, b) => Number(a) - Number(b)));
  }
});

test("the markdown of an icon of Pro says that it is paid, has no code, and names free ones", () => {
  const { name } = PRO_ICONS[0];
  const text = iconMarkdown(name)!;
  expect(text).toContain("Plain Pro");
  expect(text).toContain(`@plain-pro/icon-${name}`);
  expect(text).not.toMatch(/<svg|```/);
  const near = [...text.matchAll(/`@plain-ui\/icon-([a-z0-9-]+)`/g)].map(([, one]) => one);
  expect(near.length).toBeGreaterThan(0);
  for (const one of near) expect(isPro(findAnyIcon(one)!), one).toBe(false);
});

test("the search finds an icon of Pro, says so, and has a picture of it", () => {
  const icon = PRO_ICONS[0];
  const entry = find(library(), icon.title).hits.map((hit) => hit.entry).find((one) => one.href === `/icons/${icon.name}`);
  expect(entry).toMatchObject({ pro: true, sheet: icon.sheet });
  expect(relatedTo(icon).length).toBeGreaterThan(0);
});

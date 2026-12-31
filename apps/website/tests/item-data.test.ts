import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { screenInfo } from "@/lib/agent";
import { PRO_ICONS } from "@/lib/all-icons";
import { highlighted } from "@/lib/highlight";
import { itemData, partsData } from "@/lib/item-data";
import { PRO_COMPONENTS, PRO_PRODUCTS, PRO_SCREENS, piecesOf } from "@/lib/pro";
import { SCREENS } from "@/lib/screens";

test("the view of a screen does not carry its file", async () => {
  const item = SCREENS[0];
  const line = readFileSync(screenInfo(item).file, "utf8").split("\n").find((one) => one.startsWith("export function"))!;
  const sent = JSON.stringify(await itemData("screen", item.name, highlighted));
  expect(sent).toContain(`/api/source/${item.name}`);
  expect(sent).not.toContain(line);
  expect(sent.length).toBeLessThan(15_000);
});

test("the view of an icon of Pro has its picture and none of its lines or code", async () => {
  expect((await itemData("icon", "lock", highlighted))!.code.some(({ code }) => code.startsWith("<svg"))).toBe(true);
  const pro = new Set(PRO_ICONS.map(({ name }) => name));
  expect(pro.size).toBeGreaterThan(0);
  for (const { name } of PRO_ICONS.slice(0, 20)) {
    const item = (await itemData("icon", name, highlighted))!;
    expect(item.picture, name).toBeTruthy();
    expect(item, name).toMatchObject({ code: [], examples: [] });
    expect(item.drawing, name).toBeUndefined();
    for (const next of item.icons!) expect("drawing" in next, next.name).toBe(!pro.has(next.name));
  }
});

test("the view of a screen or component of Pro says where it runs and has no code", async () => {
  for (const [kind, all] of [["screen", PRO_SCREENS], ["component", PRO_COMPONENTS]] as const) {
    for (const { name } of all) {
      const item = (await itemData(kind, name, highlighted))!;
      expect(item, name).toMatchObject({ code: [], examples: [], install: `@plain-pro/${name}` });
      expect([item.source, item.props, item.prompt.full], name).toEqual([undefined, undefined, ""]);
      expect(item.views![0].pictures, name).toBeTruthy();
      for (const { live } of item.views!) expect(live).toMatch(/^\/(set|view)\//);
    }
  }
});

test("the parts of a product come together, each with where it runs and no code", () => {
  for (const product of PRO_PRODUCTS) {
    const parts = partsData(product.slug)!;
    expect(Object.keys(parts)).toEqual(piecesOf(product).map(({ slug }) => slug));
    for (const [slug, item] of Object.entries(parts)) {
      expect(item, slug).toMatchObject({ code: [], examples: [], part: { href: `/products/${product.slug}` } });
      expect(item.props, slug).toBeUndefined();
      /* The code, and what an agent needs to install it, come only with a free one. A flow is several parts. */
      expect(!!item.source, slug).toBe(!!product.free && !slug.startsWith("flow-"));
      const kit = product.free ? "plain-ui" : "plain-pro";
      expect(item.prompt.full.includes(`@${kit}/`), slug).toBe(!!product.free);
      expect(item.install, slug).toMatch(new RegExp(`^@${kit}/\\S+( @${kit}/\\S+)*$`));
      expect(item.views![0].live, slug).toMatch(/^\/(view\/|preview\?to=)/);
      expect(item.views![0].pictures, slug).toBeTruthy();
    }
  }
  expect(partsData("nope")).toBeUndefined();
});

test("a name nobody has gives nothing", async () => {
  for (const kind of ["component", "screen", "icon", "part", "skill", "gradient"] as const) expect(await itemData(kind, "nope", highlighted)).toBeUndefined();
  expect(await itemData("part", "ai-assistant-app/nope", highlighted)).toBeUndefined();
});

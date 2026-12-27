/* The guide for a project that already has shadcn's files, against the files themselves. */
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { COMPONENTS } from "@/lib/catalog";
import { DIFFERENT_API, MISSING_PARTS, SHARED_WITH_SHADCN } from "@/lib/install";
import { SCREENS } from "@/lib/screens";

test("the names Plain shares with shadcn are components in the kit", () => {
  const kit = COMPONENTS.map((c) => c.name);
  for (const name of [...SHARED_WITH_SHADCN, ...DIFFERENT_API.map((c) => c.name)]) expect(kit).toContain(name);
  expect(new Set(SHARED_WITH_SHADCN).size).toBe(SHARED_WITH_SHADCN.length);
});

test("the README counts the shared files and the ones that leave out parts", () => {
  const readme = readFileSync("README.md", "utf8").replace(/\s+/g, " ");
  const others = Object.keys(MISSING_PARTS).filter((name) => !DIFFERENT_API.some((c) => c.name === name)).length;
  const words: Record<number, string> = { 10: "ten", 11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen" };
  expect(readme).toContain(`${SHARED_WITH_SHADCN.length} of its components`);
  expect(readme).toContain(`${words[others]} others`);
});

test("a part listed as missing is not in Plain's file", () => {
  for (const [name, parts] of Object.entries(MISSING_PARTS)) {
    expect(SHARED_WITH_SHADCN).toContain(name);
    const source = readFileSync(`components/ui/${name}.tsx`, "utf8");
    const exported = source.slice(source.lastIndexOf("export {"));
    for (const part of parts) expect(exported, `${name} exports ${part}`).not.toMatch(new RegExp(`\\b${part}\\b`));
  }
});

test("every usage example is code, because it is printed as code", () => {
  const prose = [...COMPONENTS, ...SCREENS].filter((item) => !/^("use client"|import |\/[/*])/.test(item.usage));
  expect(prose.map((item) => item.name)).toEqual([]);
});

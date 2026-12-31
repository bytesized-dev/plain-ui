import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

test("nothing an install brings comes from the website, which has a license of its own", () => {
  const { items } = JSON.parse(readFileSync("registry.json", "utf8")) as { items: { files?: { path: string }[] }[] };
  const paths = items.flatMap((item) => item.files ?? []).map((file) => file.path);
  expect(paths.length).toBeGreaterThan(100);
  expect(paths.filter((path) => /(^|\/)apps\//.test(path) || path.startsWith("..") || path.includes("/../"))).toEqual([]);
});

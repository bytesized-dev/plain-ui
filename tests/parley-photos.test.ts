/* Every photo the sample of the forms app asks for is there, and none is left over. */
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("the forms app has a file for every photo", () => {
  const code = ["sample-data", "sample-landings"].map((file) => readFileSync(`components/parley/app/${file}.ts`, "utf8")).join("\n");
  const asked = [...code.matchAll(/\/([\w-]+)\.webp/g)].map(([, name]) => `${name}.webp`);
  expect([...new Set(asked)].toSorted()).toEqual(readdirSync("preview/public/samples/parley").toSorted());
});

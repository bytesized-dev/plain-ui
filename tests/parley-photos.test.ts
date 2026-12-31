/* Every photo the sample of the forms app asks for is there, and none is left over. */
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { PARLEY_ART } from "@/components/parley/ui/art";

test("the forms app has a file for every photo", () => {
  const files = readdirSync("components/parley", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file));
  const code = files.map((file) => readFileSync(`components/parley/${file}`, "utf8")).join("\n");
  const asked = [...code.matchAll(/(?:\/samples\/parley|SAMPLE_FOLDER\})\/([\w-]+)\.webp/g)].map(([, name]) => `${name}.webp`);
  /* The list of photos to pick from makes its addresses from names. */
  asked.push(...PARLEY_ART.map(({ id }) => id.split("/").at(-1)!));
  expect([...new Set(asked)].toSorted()).toEqual(readdirSync("preview/public/samples/parley").toSorted());
});

test("no picture of the forms app is a drawing", () => {
  const files = [...readdirSync("components/parley", { recursive: true, encoding: "utf8" }).map((file) => `components/parley/${file}`), ...readdirSync("lib").filter((file) => file.startsWith("form-")).map((file) => `lib/${file}`)];
  const drawn = files.filter((file) => /\.tsx?$/.test(file) && /["'`]art:\w/.test(readFileSync(file, "utf8")));
  expect(drawn).toEqual([]);
});

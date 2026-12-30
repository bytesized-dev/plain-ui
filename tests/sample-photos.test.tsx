import { readdirSync, readFileSync, statSync } from "node:fs";

import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { PRODUCTS } from "@/docs/samples/counter-orders-screen";
import { KINDS, picture } from "@/docs/samples/mosaic-pictures";

const FOLDER = "preview/public/photos";
const nameOf = (address: string) => /\/photos\/([\w-]+)\.webp/.exec(address)?.[1] ?? address;
const inMarkup = (node: React.ReactNode) => [...renderToStaticMarkup(node).matchAll(/\/photos\/([\w-]+)\.webp/g)].map(([, name]) => name);

/** The names that stand in the code as they are. */
const written = ["docs/samples", "docs/screen-demos"].flatMap((folder) =>
  readdirSync(folder).flatMap((file) => [...readFileSync(`${folder}/${file}`, "utf8").matchAll(/(?:photoAt\(|photo\(|shot\(|film\(|FreePhoto name=)"([\w-]+)"(?!, id)/g)].map(([, name]) => name)),
);
const gallery = [...readFileSync("docs/screen-demos/gallery-auth-screen.tsx", "utf8").matchAll(/^ {2}\["(\w+)", "/gm)].map(([, name]) => `gallery-${name}`);

/** The ones that the components show in their demos, by address. */
const shown = ["docs/demos", "docs/examples"].flatMap((folder) => readdirSync(folder).flatMap((file) => [...readFileSync(`${folder}/${file}`, "utf8").matchAll(/"\/photos\/([\w-]+)\.webp"/g)].map(([, name]) => name)));

const used = new Set([...written, ...shown, ...gallery, ...KINDS.flatMap((kind) => [picture(kind), picture(kind, true)].map(nameOf)), ...PRODUCTS.flatMap((product) => inMarkup(product.image))]);

test("every photo of the samples is there, and none is left over", () => {
  expect(readdirSync(FOLDER).map((file) => file.replace(".webp", "")).sort()).toEqual([...used].sort());
});

test("no photo of the samples is heavy", () => {
  expect(readdirSync(FOLDER).filter((file) => statSync(`${FOLDER}/${file}`).size > 160_000)).toEqual([]);
});

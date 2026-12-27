import { readdirSync, readFileSync, statSync } from "node:fs";

import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import type { TableFile } from "@/components/screens/apricot-table-screen";
import { drawFile, TABLES } from "@/docs/samples/apricot-table-screen";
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
const files = TABLES.flatMap((table) => table.records.flatMap((record) => Object.values(record.values).flat())).filter((value): value is TableFile => !!value && typeof value === "object" && "type" in value);

const used = new Set([...written, ...gallery, ...KINDS.flatMap((kind) => [picture(kind), picture(kind, true)].map(nameOf)), ...PRODUCTS.flatMap((product) => inMarkup(product.image)), ...files.flatMap((file) => inMarkup(drawFile(file)))]);

test("every photo of the samples is there, and none is left over", () => {
  expect(readdirSync(FOLDER).map((file) => file.replace(".webp", "")).sort()).toEqual([...used].sort());
});

test("no photo of the samples is heavy", () => {
  expect(readdirSync(FOLDER).filter((file) => statSync(`${FOLDER}/${file}`).size > 160_000)).toEqual([]);
});

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { FREE_PRODUCTS } from "@/lib/free-products";
import { productParts } from "@/lib/product";
import { sourcesOf } from "@/lib/registry";
import { SCREENS } from "@/lib/screens";

/* The free screens and the parts of a free whole app: what /api/source/<name> has the code of. */
export const SOURCES: ReadonlyMap<string, string[]> = new Map([...SCREENS.map(({ name }): [string, string[]] => [name, [`components/screens/${name}.tsx`]]), ...FREE_PRODUCTS.flatMap(productParts).map(({ name }): [string, string[]] => [name, sourcesOf(name)])]);

/** The code of one, from this repo. */
export const sourceOf = (name: string) =>
  SOURCES.get(name)
    ?.map((path) => readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8"))
    .join("\n");

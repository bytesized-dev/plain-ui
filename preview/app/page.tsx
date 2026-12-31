import { Suspense } from "react";

import { CATEGORIES, COUNT, byCategory } from "@/lib/catalog";
import { FREE_PRODUCTS } from "@/lib/free-products";
import { ICONS } from "@/lib/icons";
import { productParts } from "@/lib/product";
import { SCREEN_CATEGORIES, SCREEN_COUNT, screensIn } from "@/lib/screens";

import { Gallery, Shelves, type Shelf } from "../parts/gallery";
import { Page } from "../parts/page";

/* All of it comes from the lists of the kit, so a new part is here as soon as it is in its list. */
const SHELVES: Shelf[] = [
  {
    id: "components",
    title: "Components",
    count: COUNT,
    groups: CATEGORIES.map(({ id, label }) => ({ title: label, items: byCategory(id).map(({ name, title, description }) => ({ href: `/components/${name}`, label: title, words: description })) })),
  },
  {
    id: "screens",
    title: "Screens",
    count: SCREEN_COUNT,
    groups: SCREEN_CATEGORIES.map(({ id, label }) => ({ title: label, items: screensIn(id).map(({ name, title, description }) => ({ href: `/view/${name}`, label: title, words: `${label} ${description}` })) })),
  },
  ...FREE_PRODUCTS.map((product) => ({
    id: product.name,
    title: product.title,
    count: productParts(product).length,
    groups: [
      { title: "The whole app", items: [{ href: product.href, label: "Open the app", words: product.description }] },
      ...product.groups.map(({ title, kind, parts }) => ({ title, items: parts.map((part) => ({ href: `/parts/${part.name}`, label: part.title, words: `${kind} ${part.description} ${part.words}` })) })),
    ],
  })),
  {
    id: "icons",
    title: "Icons",
    count: ICONS.length,
    groups: [{ title: "On one page", items: [{ href: "/icons", label: `All ${ICONS.length} icons` }] }],
    extra: ICONS.map(({ name, title, words }) => ({ href: `/icons?icon=${name}#icon-${name}`, label: title, words: `icon ${words}` })),
  },
];

export default function Home() {
  return (
    <Page title="Everything in the kit" text="Open a part to try it. Change its file, and the page follows.">
      <Suspense fallback={<Shelves shelves={SHELVES} />}>
        <Gallery shelves={SHELVES} />
      </Suspense>
    </Page>
  );
}

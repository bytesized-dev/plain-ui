import type { Metadata } from "next";

import { ComponentList } from "@/components/site/component-list";
import { CollectionPage } from "@/components/site/page-top";
import { CATEGORIES, COMPONENTS, COUNT, byCategory } from "@/lib/catalog";
import { ALIASES } from "@/lib/kit-search";
import { FREE_APP_COUNT, PRO_COMPONENTS, PRO_PRODUCTS, partsOfKind, picturesOf } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Components",
  description: `${COUNT} React components, white and black with one accent colour. Open one for its live preview, code, props and install command.`,
};

/* Other names people have for a component, such as "modal" for a dialog. */
const words = (name: string) => Object.entries(ALIASES).flatMap(([word, names]) => (names.includes(name) ? [word] : [])).join(" ");

const FREE = CATEGORIES.flatMap(({ id }) => byCategory(id).map(({ name, title }) => ({ name, title, words: words(name), href: `/components/${name}`, group: id })));
/* These run in the live demos. */
const FRAMED = [
  ...PRO_COMPONENTS.map(({ name, title }) => ({ name, title, words: "", href: `/components/${name}`, group: "animated", pro: true, pictures: picturesOf(name) })),
  ...PRO_PRODUCTS.flatMap((product) =>
    partsOfKind(product, "component").map((part) => ({ name: part.name, title: part.title, words: `${part.words} ${product.title}`, href: `/products/${product.slug}/${part.slug}`, group: product.slug, pro: !product.free, pictures: picturesOf(part.name) })),
  ),
];

export default function ComponentsPage() {
  return (
    <CollectionPage title="Components" text={`${COMPONENTS.length + FRAMED.length} React components. ${COUNT + FREE_APP_COUNT.components} are free, the rest come with Pro.`}>
      <ComponentList cards={[...FREE, ...FRAMED]} groups={[...CATEGORIES.map(({ id, label }) => ({ id, label, pro: false })), ...PRO_PRODUCTS.map(({ slug, title, free }) => ({ id: slug, label: title, pro: !free }))]} />
    </CollectionPage>
  );
}

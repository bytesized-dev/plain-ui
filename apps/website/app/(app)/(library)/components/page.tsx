import type { Metadata } from "next";

import { ComponentList, type ComponentCard, type ProductGroup } from "@/components/site/component-list";
import { CollectionPage } from "@/components/site/page-top";
import { CATEGORIES, COMPONENTS, COUNT, byCategory } from "@/lib/catalog";
import { inPartOrder } from "@/lib/component-groups";
import { ALIASES } from "@/lib/kit-search";
import { FREE_APP_COUNT, PRO_COMPONENTS, PRO_PRODUCTS, partsOfKind, picturesOf, type ProProduct } from "@/lib/pro";
import { PRODUCT_CARDS } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Components",
  description: `${COUNT} React components, white and black with one accent colour. Open one for its live preview, code, props and install command.`,
};

/* Other names people have for a component, such as "modal" for a dialog. */
const words = (name: string) => Object.entries(ALIASES).flatMap(([word, names]) => (names.includes(name) ? [word] : [])).join(" ");

const FREE = CATEGORIES.flatMap(({ id }) => byCategory(id).map(({ name, title }): ComponentCard => ({ name, title, words: words(name), href: `/components/${name}`, group: id })));
/* These run in the live demos. */
const FRAMED = [
  ...PRO_COMPONENTS.map(({ name, title }): ComponentCard => ({ name, title, words: "", href: `/components/${name}`, group: "animated", pro: true, pictures: picturesOf(name) })),
  ...PRO_PRODUCTS.flatMap((product) =>
    inPartOrder(partsOfKind(product, "component")).map((part): ComponentCard => ({ name: part.name, title: part.title, words: `${part.words} ${product.title}`, href: `/products/${product.slug}/${part.slug}`, group: product.slug, pro: !product.free, pictures: picturesOf(part.name) })),
  ),
];

/* Three small parts that show the look of a product at a glance. A wide picture would be too small beside the others. */
function sampleOf({ name, groups }: ProProduct) {
  const has = new Set(groups.flatMap(({ parts }) => parts.map((part) => part.name)));
  const pictured = (part: string) => (has.has(`${name}-${part}`) ? picturesOf(`${name}-${part}`) : {});
  const small = ["chips", "tabs", "select"].map(pictured).find(({ light }) => light && light.width < 850);
  return [pictured("button"), small, pictured("tag")].flatMap((one) => (one?.light ? [one] : []));
}

const PRODUCTS = PRODUCT_CARDS.map(({ slug, title, href, logo, pro }): ProductGroup => ({ id: slug, label: title, short: title.replace(/ app$/, ""), href, logo, pro, sample: sampleOf(PRO_PRODUCTS.find((one) => one.slug === slug)!) }));

export default function ComponentsPage() {
  return (
    <CollectionPage title="Components" text={`${COMPONENTS.length + FRAMED.length} React components. ${COUNT + FREE_APP_COUNT.components} are free, the rest come with Pro.`}>
      <ComponentList cards={[...FREE, ...FRAMED]} categories={CATEGORIES.filter(({ id }) => id !== "animated").map(({ id, label }) => ({ id, label }))} products={PRODUCTS} />
    </CollectionPage>
  );
}

import type { Metadata } from "next";

import { NewScript } from "@/components/site/new-badge";
import { CollectionPage } from "@/components/site/page-top";
import { ProductList } from "@/components/site/product-list";
import { KINDS, PRODUCT_CARDS } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Products",
  description: "Whole apps as React code: sign up, onboarding, the app itself, billing and settings, each in a look of its own.",
};

const SCREENS = PRODUCT_CARDS.reduce((sum, { screens }) => sum + screens, 0);

export default function ProductsPage() {
  return (
    <CollectionPage title="Products" text={<>Explore {PRODUCT_CARDS.length} apps and {SCREENS} screens, then get the code.</>}>
      <NewScript untils={PRODUCT_CARDS.map(({ newUntil }) => newUntil)} />
      <ProductList products={PRODUCT_CARDS} kinds={KINDS} />
    </CollectionPage>
  );
}

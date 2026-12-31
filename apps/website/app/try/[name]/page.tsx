import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { stageOf } from "@/components/docs/pro-page";
import { ProductWindow } from "@/components/site/product-window";
import { Tips } from "@/components/site/tips";
import { TryWindow } from "@/components/site/try-window";
import { PRO_PRODUCTS, findProduct } from "@/lib/pro";
import { SCREENS, findScreen } from "@/lib/screens";
import { startOf } from "@/lib/showcase";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return [...SCREENS.map(({ name }) => ({ name })), ...PRO_PRODUCTS.map(({ slug }) => ({ name: slug }))];
}

/* The page of the screen or the product is the one to index. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const product = findProduct(name);
  const item = product ?? findScreen(name);
  return { title: item && `${product ? "Preview of the" : "Try"} ${item.title}`, description: item?.description, robots: { index: false }, alternates: { canonical: `/${product ? "products" : "screens"}/${name}` } };
}

/** One screen to use, as large as the window. For a product it goes on to the demo (product-window.tsx). */
export default function TryPage({ params }: Props) {
  return (
    <>
      <Suspense>
        <Content params={params} />
      </Suspense>
      <Tips />
    </>
  );
}

async function Content({ params }: Props) {
  const { name } = await params;
  const product = findProduct(name);
  if (product) {
    const start = startOf(product);
    return <ProductWindow free={product.free} home={`/products/${name}`} {...stageOf(product)} start={start.id} live={start.live} />;
  }
  const screen = findScreen(name);
  if (!screen) notFound();
  return <TryWindow name={name} title={screen.title} mode={screen.mode} />;
}

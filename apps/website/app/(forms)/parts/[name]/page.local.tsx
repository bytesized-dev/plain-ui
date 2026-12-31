import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDemo } from "@/components/docs/product-demos";
import { FREE_PRODUCTS } from "@/lib/free-products";
import { productParts } from "@/lib/product";

const PARTS = FREE_PRODUCTS.flatMap(productParts);

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return PARTS.map(({ name }) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  return { title: PARTS.find((part) => part.name === name)?.title, robots: { index: false } };
}

/* One part of the free app with nothing around it. */
export default function PartPage({ params }: Props) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { name } = await params;
  if (!PARTS.some((part) => part.name === name)) notFound();
  return (
    <div data-slot="product-demo" className="grid min-h-dvh items-center p-6 *:min-w-0">
      <ProductDemo name={name} />
    </div>
  );
}

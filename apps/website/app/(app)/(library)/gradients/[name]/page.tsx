import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageLoading } from "@/components/docs/page-loading";
import { ItemPage } from "@/components/site/item/item-page";
import { GRADIENTS, findGradient } from "@/lib/gradients";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return GRADIENTS.map(({ name }) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const one = findGradient((await params).name);
  return one ? { title: `${one.title} gradient for React`, description: `${one.title}, a gradient background for React with a ${one.surface.toLowerCase()} surface, still or slowly moving.${one.pro ? " It comes with Plain Pro." : " Free. Change it, then copy the code or save a PNG."}` } : {};
}

export default function GradientPage(props: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const one = findGradient((await params).name);
  if (!one) notFound();
  return <ItemPage kind="gradient" item={{ name: one.name, title: one.title, pro: one.pro }} />;
}

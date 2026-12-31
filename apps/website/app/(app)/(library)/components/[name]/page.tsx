import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageLoading } from "@/components/docs/page-loading";
import { ItemPage } from "@/components/site/item/item-page";
import { COMPONENTS, findComponent } from "@/lib/catalog";
import { PRO_COMPONENTS, findProComponent } from "@/lib/pro";

type Props = { params: Promise<{ name: string }> };

export const generateStaticParams = () => [...COMPONENTS, ...PRO_COMPONENTS].map(({ name }) => ({ name }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const item = findComponent(name) ?? findProComponent(name);
  return item ? { title: `${item.title} component for React`, description: item.description } : {};
}

export default function ComponentPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { name } = await params;
  const pro = findProComponent(name);
  if (pro) return <ItemPage kind="component" item={{ name, title: pro.title, pro: true }} />;
  const item = findComponent(name);
  if (!item) notFound();
  return <ItemPage kind="component" item={{ name: item.name, title: item.title }} />;
}

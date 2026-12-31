import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageLoading } from "@/components/docs/page-loading";
import { ItemPage } from "@/components/site/item/item-page";
import { GroupPage } from "@/components/site/list-page";
import { screenGroups } from "@/lib/list-groups";
import { PRO_SCREENS, SCREEN_KINDS, findProScreen } from "@/lib/pro";
import { SCREENS, findScreen } from "@/lib/screens";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return [...[...SCREENS, ...PRO_SCREENS].map(({ name }) => ({ name })), ...SCREEN_KINDS.map(({ id }) => ({ name: id }))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const group = SCREEN_KINDS.find((one) => one.id === name);
  if (group) return { title: `${group.label} screens for React`, description: group.text };
  const screen = findScreen(name) ?? findProScreen(name)?.screen;
  return screen ? { title: `${screen.title} screen for React`, description: screen.description } : {};
}

export default function ScreenPage({ params }: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { name } = await params;
  const pro = findProScreen(name);
  if (pro) return <ItemPage kind="screen" item={{ name, title: pro.screen.title, mode: pro.screen.mode, pro: true }} />;
  if (SCREEN_KINDS.some((one) => one.id === name)) {
    const groups = screenGroups();
    return <GroupPage kind="screen" group={groups.find((one) => one.id === name)!} groups={groups} />;
  }
  const screen = findScreen(name);
  if (!screen) notFound();
  return <ItemPage kind="screen" item={{ name, title: screen.title, mode: screen.mode }} />;
}

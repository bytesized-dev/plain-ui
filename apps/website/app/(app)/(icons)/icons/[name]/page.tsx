import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { drawingOf } from "@/components/docs/icon-outlines";
import { soundOf } from "@/components/docs/icon-sound-names";
import { PageLoading } from "@/components/docs/page-loading";
import { IconsApp } from "@/components/plain-icons/app";
import { iconInfo } from "@/lib/agent";
import { ahead } from "@/lib/ahead";
import { ALL_ICONS, findAnyIcon, isPro } from "@/lib/all-icons";
import { ICONS, iconStyles } from "@/lib/icons";
import { CONTENT_ID } from "@/lib/site";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return ahead(ALL_ICONS.map(({ name }) => ({ name })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const icon = findAnyIcon((await params).name);
  return icon ? { title: `${icon.title} icon for React`, description: `An animated ${icon.title.toLowerCase()} icon in ${iconStyles()}. ${isPro(icon) ? icon.motion : iconInfo(icon).motion}` } : {};
}

export default function IconPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main id={CONTENT_ID}>
          <PageLoading />
        </main>
      }
    >
      <Content params={params} />
    </Suspense>
  );
}

/* The same page as /icons, with this one picked. The others are asked for by the page itself. */
async function Content({ params }: Props) {
  const icon = findAnyIcon((await params).name);
  if (!icon) notFound();
  const { name, title, category, words } = icon;
  return (
    <IconsApp
      arrived={isPro(icon) ? { name, title, category, words, sheet: icon.sheet } : { name, title, category, words, sound: soundOf(icon.name) }}
      outlines={isPro(icon) ? {} : { [name]: drawingOf(icon.name) }}
      total={ALL_ICONS.length}
      free={ICONS.length}
    />
  );
}

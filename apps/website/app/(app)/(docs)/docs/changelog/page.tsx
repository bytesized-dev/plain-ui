import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Changelog } from "@/components/docs/changelog";
import { docMeta } from "@/components/docs/doc";
import { changelogEntries } from "@/lib/docs/changelog";
import { DOC_PAGES } from "@/lib/pages";
import { CHANGELOG } from "@/lib/site";

const HREF = "/docs/changelog";

export const metadata: Metadata = CHANGELOG ? docMeta(HREF) : {};

export default function Page() {
  if (!CHANGELOG) notFound();
  const { title, text } = DOC_PAGES.find((page) => page.href === HREF)!;
  return <Changelog title={title} text={text} entries={changelogEntries()} />;
}

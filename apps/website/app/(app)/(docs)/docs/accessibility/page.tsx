import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";

export const metadata: Metadata = docMeta("/docs/accessibility");

export default function Page() {
  return <DocPage href="/docs/accessibility" />;
}

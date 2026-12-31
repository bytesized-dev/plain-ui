import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";

export const metadata: Metadata = docMeta("/design-system/motion");

export default function Page() {
  return <DocPage href="/design-system/motion" />;
}

import type { Metadata } from "next";

import { DOCS_ORIGIN } from "@/lib/addresses";

/* Their canonical and shared addresses are those of the docs, which can have one of their own. */
export const metadata: Metadata = { metadataBase: new URL(DOCS_ORIGIN) };

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

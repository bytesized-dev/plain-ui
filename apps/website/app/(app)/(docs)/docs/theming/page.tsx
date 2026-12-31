import type { Metadata } from "next";

import { DocPage, docMeta } from "@/components/docs/doc";
import { TokenPlayground } from "@/components/site/tokens-live";

export const metadata: Metadata = docMeta("/docs/theming");

export default function Page() {
  return <DocPage href="/docs/theming" demos={{ playground: <TokenPlayground /> }} />;
}

import type { Metadata } from "next";

import { ArticlePage } from "@/components/parley/app/help-page";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return <ArticlePage />;
}

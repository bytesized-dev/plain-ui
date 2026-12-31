import type { Metadata } from "next";

import { NewsPage } from "@/components/parley/app/help-page";

export const metadata: Metadata = { title: "What is new" };

export default function Page() {
  return <NewsPage />;
}

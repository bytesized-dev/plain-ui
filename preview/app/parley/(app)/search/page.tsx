import type { Metadata } from "next";

import { SearchPage } from "@/components/parley/app/search-page";

export const metadata: Metadata = { title: "Search" };

export default function Page() {
  return <SearchPage />;
}

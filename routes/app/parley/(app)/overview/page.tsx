import type { Metadata } from "next";

import { OverviewPage } from "@/components/parley/app/overview-page";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return <OverviewPage />;
}

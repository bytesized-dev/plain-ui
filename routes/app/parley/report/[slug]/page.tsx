import type { Metadata } from "next";

import { OpenReportPage } from "@/components/parley/app/open-report";

export const metadata: Metadata = { title: "Report" };

export default function Page() {
  return <OpenReportPage />;
}

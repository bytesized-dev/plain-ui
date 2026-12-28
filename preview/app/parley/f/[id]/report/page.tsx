import type { Metadata } from "next";

import { ReportPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Report" };

export default function Page() {
  return <ReportPage />;
}

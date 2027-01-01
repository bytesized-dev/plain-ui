import type { Metadata } from "next";

import { AutomationIdeasPage } from "@/components/parley/app/automation-ideas-page";

export const metadata: Metadata = { title: "New automation" };

export default function Page() {
  return <AutomationIdeasPage />;
}

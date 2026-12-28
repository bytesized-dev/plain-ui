import type { Metadata } from "next";

import { AutomationsPage } from "@/components/parley/app/automations-page";

export const metadata: Metadata = { title: "Automations" };

export default function Page() {
  return <AutomationsPage />;
}

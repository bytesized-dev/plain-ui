import type { Metadata } from "next";

import { HelpPage } from "@/components/parley/app/help-page";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return <HelpPage />;
}

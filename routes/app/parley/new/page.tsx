import type { Metadata } from "next";

import { StartPage } from "@/components/parley/app/new-form";

export const metadata: Metadata = { title: "New form" };

export default function Page() {
  return <StartPage />;
}

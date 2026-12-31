import type { Metadata } from "next";

import { CheckPage } from "@/components/parley/app/check-page";

export const metadata: Metadata = { title: "Check" };

export default function Page() {
  return <CheckPage />;
}

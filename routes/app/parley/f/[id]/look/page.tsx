import type { Metadata } from "next";

import { LookPage } from "@/components/parley/app/look-page";

export const metadata: Metadata = { title: "Look" };

export default function Page() {
  return <LookPage />;
}

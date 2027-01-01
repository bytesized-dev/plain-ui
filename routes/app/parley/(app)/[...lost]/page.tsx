import type { Metadata } from "next";

import { LostPage } from "@/components/parley/app/lost-page";

export const metadata: Metadata = { title: "Not here" };

export default function Page() {
  return <LostPage />;
}

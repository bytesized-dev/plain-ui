import type { Metadata } from "next";

import { LatestPage } from "@/components/parley/app/latest-page";

export const metadata: Metadata = { title: "Answers" };

export default function Page() {
  return <LatestPage />;
}

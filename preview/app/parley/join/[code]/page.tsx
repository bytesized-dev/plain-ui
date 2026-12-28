import type { Metadata } from "next";

import { JoinPage } from "@/components/parley/app/join-page";

export const metadata: Metadata = { title: "Join", robots: { index: false } };

export default function Page() {
  return <JoinPage />;
}

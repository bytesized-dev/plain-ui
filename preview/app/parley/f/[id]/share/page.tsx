import type { Metadata } from "next";

import { SharePage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Share" };

export default function Page() {
  return <SharePage />;
}

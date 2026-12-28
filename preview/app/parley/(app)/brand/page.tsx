import type { Metadata } from "next";

import { KitsPage } from "@/components/parley/app/kits-page";

export const metadata: Metadata = { title: "Brand kits" };

export default function Page() {
  return <KitsPage />;
}

import type { Metadata } from "next";

import { KitStartPage } from "@/components/parley/app/kit-start-page";

export const metadata: Metadata = { title: "New brand kit" };

export default function Page() {
  return <KitStartPage />;
}

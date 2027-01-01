import type { Metadata } from "next";

import { KitPage } from "@/components/parley/app/kit-page";

export const metadata: Metadata = { title: "Brand kit" };

export default function Page() {
  return <KitPage />;
}

import type { Metadata } from "next";

import { OpenLandingPage } from "@/components/parley/app/open-landing";

export const metadata: Metadata = { title: "Page", robots: { index: false } };

export default function Page() {
  return <OpenLandingPage />;
}

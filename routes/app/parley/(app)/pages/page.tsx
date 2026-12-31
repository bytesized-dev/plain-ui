import type { Metadata } from "next";

import { LandingsPage } from "@/components/parley/app/landings-page";

export const metadata: Metadata = { title: "Pages" };

export default function Page() {
  return <LandingsPage />;
}

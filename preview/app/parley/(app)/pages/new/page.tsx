import type { Metadata } from "next";

import { LandingStartPage } from "@/components/parley/app/landing-start-page";

export const metadata: Metadata = { title: "New page" };

export default function Page() {
  return <LandingStartPage />;
}

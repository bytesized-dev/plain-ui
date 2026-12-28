import type { Metadata } from "next";

import { LandingPage } from "@/components/parley/app/landing-page";

export const metadata: Metadata = { title: "Page" };

export default function Page() {
  return <LandingPage />;
}

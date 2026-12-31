import type { Metadata } from "next";

import { WelcomePage } from "@/components/parley/app/entry";

export const metadata: Metadata = { title: "Welcome" };

export default function Page() {
  return <WelcomePage />;
}

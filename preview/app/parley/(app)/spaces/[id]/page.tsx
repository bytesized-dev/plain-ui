import type { Metadata } from "next";

import { SpacePage } from "@/components/parley/app/space-page";

export const metadata: Metadata = { title: "Space" };

export default function Page() {
  return <SpacePage />;
}

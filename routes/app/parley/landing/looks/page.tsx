import type { Metadata } from "next";

import { ParleySiteLooks } from "@/components/parley/site/looks";

export const metadata: Metadata = { title: "Looks", description: "Twelve looks, or one from your own colour, on every form." };

export default function Page() {
  return <ParleySiteLooks />;
}

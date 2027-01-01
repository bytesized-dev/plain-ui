import type { Metadata } from "next";

import { ParleySitePrices } from "@/components/parley/site/prices";

export const metadata: Metadata = { title: "Prices", description: "Free up to 100 answers a month, and two plans after that." };

export default function Page() {
  return <ParleySitePrices />;
}

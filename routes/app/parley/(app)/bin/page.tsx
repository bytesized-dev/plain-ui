import type { Metadata } from "next";

import { BinPage } from "@/components/parley/app/bin-page";

export const metadata: Metadata = { title: "Bin" };

export default function Page() {
  return <BinPage />;
}

import type { Metadata } from "next";

import { InvoicePage } from "@/components/parley/app/invoice-page";

export const metadata: Metadata = { title: "Invoice" };

export default function Page() {
  return <InvoicePage />;
}

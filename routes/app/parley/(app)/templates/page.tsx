import type { Metadata } from "next";

import { TemplatesPage } from "@/components/parley/app/new-form";

export const metadata: Metadata = { title: "Templates" };

export default function Page() {
  return <TemplatesPage />;
}

import type { Metadata } from "next";

import { FormsPage } from "@/components/parley/app/workspace";

export const metadata: Metadata = { title: "Forms" };

export default function Page() {
  return <FormsPage />;
}

import type { Metadata } from "next";

import { PreviewPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Preview" };

export default function Page() {
  return <PreviewPage />;
}

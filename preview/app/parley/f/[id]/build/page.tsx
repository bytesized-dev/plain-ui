import type { Metadata } from "next";

import { BuildPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Questions" };

export default function Page() {
  return <BuildPage />;
}

import type { Metadata } from "next";

import { TranslatePage } from "@/components/parley/app/translate-page";

export const metadata: Metadata = { title: "Languages" };

export default function Page() {
  return <TranslatePage />;
}

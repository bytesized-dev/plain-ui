import type { Metadata } from "next";

import { LogicPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Logic" };

export default function Page() {
  return <LogicPage />;
}

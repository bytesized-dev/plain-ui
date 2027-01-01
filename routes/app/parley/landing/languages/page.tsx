import type { Metadata } from "next";

import { ParleySiteLanguages } from "@/components/parley/site/languages";

export const metadata: Metadata = { title: "Languages", description: "One form that everyone can read, hear and use." };

export default function Page() {
  return <ParleySiteLanguages />;
}

import type { Metadata } from "next";

import { ParleySiteAnswers } from "@/components/parley/site/answers";

export const metadata: Metadata = { title: "Answers", description: "See what people said without reading every line." };

export default function Page() {
  return <ParleySiteAnswers />;
}

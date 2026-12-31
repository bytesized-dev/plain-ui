import type { Metadata } from "next";

import { AnswersPage } from "@/components/parley/app/editor";

export const metadata: Metadata = { title: "Answers" };

export default function Page() {
  return <AnswersPage />;
}

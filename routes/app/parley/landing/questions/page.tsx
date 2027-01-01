import type { Metadata } from "next";

import { ParleySiteQuestions } from "@/components/parley/site/questions";

export const metadata: Metadata = { title: "Questions", description: "Write a question and pick from 27 ways to answer it." };

export default function Page() {
  return <ParleySiteQuestions />;
}

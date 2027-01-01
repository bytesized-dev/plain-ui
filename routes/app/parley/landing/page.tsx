import type { Metadata } from "next";

import { ParleySiteHome } from "@/components/parley/site/home";

export const metadata: Metadata = { title: { absolute: "Plain UI · Forms people finish" }, description: "One question at a time, in your colours, on any screen." };

export default function Page() {
  return <ParleySiteHome />;
}

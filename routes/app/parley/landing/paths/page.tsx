import type { Metadata } from "next";

import { ParleySitePaths } from "@/components/parley/site/paths";

export const metadata: Metadata = { title: "Paths", description: "Ask people only what fits what they said." };

export default function Page() {
  return <ParleySitePaths />;
}

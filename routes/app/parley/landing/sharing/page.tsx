import type { Metadata } from "next";

import { ParleySiteSharing } from "@/components/parley/site/sharing";

export const metadata: Metadata = { title: "Sharing", description: "A link, a code on the door, an email, or your own website." };

export default function Page() {
  return <ParleySiteSharing />;
}

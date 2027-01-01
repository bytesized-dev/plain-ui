import type { Metadata } from "next";

import { ParleySiteFollowUp } from "@/components/parley/site/follow-up";

export const metadata: Metadata = { title: "Follow-up", description: "Emails that go out by themselves after an answer." };

export default function Page() {
  return <ParleySiteFollowUp />;
}

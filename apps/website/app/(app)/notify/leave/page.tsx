import type { Metadata } from "next";

import { LeaveForm } from "@/components/site/notify-form";

export const metadata: Metadata = { title: "Leave the list", description: "Take your email off the list for Plain Pro.", robots: { index: false } };

export default function LeavePage() {
  return <LeaveForm />;
}

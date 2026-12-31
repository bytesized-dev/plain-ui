import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NotifyForm } from "@/components/site/notify-form";
import { NOTIFY } from "@/lib/accounts";

export const metadata: Metadata = { title: "Get notified", description: "Leave your email and hear when Plain Pro is on sale." };

/** Where the buttons of Pro lead on the live site until Pro is on sale. Everywhere else they lead to the prices. */
export default function NotifyPage() {
  if (!NOTIFY) notFound();
  return <NotifyForm />;
}

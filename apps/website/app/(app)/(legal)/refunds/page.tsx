import type { Metadata } from "next";
import Link from "next/link";

import { LEGAL_LINK, LegalPage, SupportLink } from "@/components/site/legal-page";
import { REFUND_DAYS } from "@/lib/pricing";

export const metadata: Metadata = { title: "Refunds", description: `You can get a refund for Plain Pro within ${REFUND_DAYS} days of buying it.` };

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refunds"
      line={`You can get a refund within ${REFUND_DAYS} days of buying Pro.`}
      parts={[
        ["What it covers", "Plain Pro. The rest of Plain UI is free."],
        ["Paid yearly", `The ${REFUND_DAYS} days start when you buy it, not when it renews. A renewal is not paid back, but you can stop the next one in your account.`],
        ["Your license key", "It stops working after a refund, and so do the updates that come with it."],
        [
          "The code you have",
          <>
            The{" "}
            <Link href="/license" className={LEGAL_LINK}>
              license
            </Link>{" "}
            ends too, so delete the Pro code, also from apps you made with it.
          </>,
        ],
        ["Who pays it back", "Polar takes the payment, so the refund comes from Polar too."],
        [
          "How to ask",
          <>
            Write to <SupportLink /> from the email you bought Pro with.
          </>,
        ],
      ]}
    />
  );
}

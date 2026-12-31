import type { Metadata } from "next";
import Link from "next/link";

import { LEGAL_LINK, LegalPage, MIT_LICENSE, SupportLink } from "@/components/site/legal-page";
import { ON_SALE, REFUND_DAYS } from "@/lib/pricing";

export const metadata: Metadata = { title: "Terms", description: "What you may do with Plain UI, how buying Pro works, and what we don't promise." };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      line="The free kit is yours to use. Pro has a few rules more."
      parts={[
        [
          "The free kit",
          <>
            The components, screens and icons without a Pro badge have the{" "}
            <a href={MIT_LICENSE} className={LEGAL_LINK}>
              MIT license
            </a>
            . You may use and change them, also in products you sell. Keep the license text with copies of the code.
          </>,
        ],
        [
          "Plain Pro",
          <>
            {ON_SALE ? "You buy it once or yearly. Both have everything in Pro. " : "It is not on sale yet. "}
            What you may do with its code is in the{" "}
            <Link href="/license" className={LEGAL_LINK}>
              license
            </Link>
            .
          </>,
        ],
        ["Live demos", "They are only for trying the Pro apps. Don't copy, host or reuse their code or design."],
        ["Paid once", "Nothing renews, and every future update is included."],
        ["Paid yearly", "It renews each year until you stop it in your account. New products and updates come while it runs. After that you keep the code you have."],
        ["Paying", "Polar sells Pro for us. It takes the payment and any tax, and its own terms are shown when you pay."],
        [
          "Money back",
          <>
            You can get a refund within {REFUND_DAYS} days of buying Pro. See{" "}
            <Link href="/refunds" className={LEGAL_LINK}>
              Refunds
            </Link>
            .
          </>,
        ],
        ["Your license key", "It is for you. Keep it out of public code. If it leaks, make a new one in your account and the old one stops."],
        ["What we don't promise", "Plain UI comes as it is, without a warranty. Test it before your customers use it."],
        ["Names of others", "Names and logos of other companies belong to them. Showing one doesn't mean they work with us."],
        [
          "Questions",
          <>
            Write to <SupportLink />.
          </>,
        ],
      ]}
    />
  );
}

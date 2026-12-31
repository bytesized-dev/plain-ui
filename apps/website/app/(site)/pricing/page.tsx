import "../../sales.css";

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { BuyNotice } from "@/components/site/account/buy";
import type { QA } from "@/components/site/faq";
import { Get } from "@/components/site/pricing";
import { Finale } from "@/components/site/landing/finale";
import { SIDES } from "@/components/site/landing/look";
import { Price } from "@/components/site/landing/price";
import { Compare } from "@/components/site/sales/compare";
import { Head, Hello, Part } from "@/components/site/sales/part";
import { Questions } from "@/components/site/sales/questions";
import { TryFirst } from "@/components/site/sales/try-first";
import { ACCOUNTS_ON } from "@/lib/accounts";
import { PRO_GRADIENTS } from "@/lib/gradients";
import { REPO_URL } from "@/lib/install";
import { ON_SALE, PRICE, REFUND_DAYS } from "@/lib/pricing";
import { SKILLS } from "@/lib/skills";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Plain UI is free. Plain Pro is $${PRICE.full} once, or $${PRICE.early} for the first ${PRICE.earlyBuyers} buyers, or $${PRICE.yearly} a year.${ON_SALE ? "" : " It is not on sale yet."}`,
};

const more = (href: string, words: string) => (
  <Link href={href} className="rounded-sm text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink focus-ring">
    {words}
  </Link>
);

/* The home page, the refunds page and the license say the same, so change them together. */
const QUESTIONS: QA[] = [
  ...(ON_SALE ? [] : [{ q: "When can I buy Pro?", a: "Not yet, and there is no date." }]),
  { q: "What is the difference between once and yearly?", a: "Both have everything in Pro. Paid once, every future update is included. Paid yearly, new products and updates come while it runs." },
  { q: "What happens if I stop paying yearly?", a: "You keep the code you have. New products and updates stop." },
  { q: "Can I get a refund?", a: <>Yes, within {REFUND_DAYS} days of buying Pro. A yearly renewal is not paid back. {more("/refunds", "Refunds")}</> },
  { q: "What may I build with Pro?", a: <>As many apps as you like, for yourself and for clients, free or paid. One purchase is for one person, and the Pro code can&apos;t be shared or sold by itself. {more("/license", "License")}</> },
  { q: "Can I give a client the code?", a: <>Yes, the finished app with all its code. They may change it and let other developers work on it. {more("/license", "License")}</> },
  { q: "What do I need to use Pro?", a: <>A React app with Tailwind CSS and shadcn. {more("/docs/installation", "How to install")}</> },
  { q: "Does Pro come with a server?", a: "No. It is the interface. You connect your own sign in, database, payments and emails." },
  { q: "Which agents do the skills work with?", a: "We tested Claude Sonnet 5.6 and Claude Haiku 5.5. Other agents may work." },
];

export default function PricingPage() {
  return (
    <div data-landing data-sales className="[overflow-wrap:break-word]">
      <Hello title="Pay once. Keep the code.">Or start free. You need no account for it.</Hello>
      <section aria-label="Prices" className={cn(SIDES, "mt-10 sm:mt-14")}>
        {ACCOUNTS_ON && (
          <Suspense>
            <BuyNotice />
          </Suspense>
        )}
        <h2 className="sr-only">Prices</h2>
        <Price />
      </section>
      <Part id="compare">
        <Head title="See what Pro adds" className="mb-6 text-center sm:mb-7" />
        <Compare />
        <div className="mt-8 flex flex-col items-center gap-5 sm:mt-10">
          <p className="text-center text-[15px] text-ink-2">
            Pro also adds {PRO_GRADIENTS.length} gradients and {SKILLS.length} agent skills.
          </p>
          <Get plan="once" under="hidden" className="h-11 w-auto rounded-full border-0 bg-ink px-5! text-[14px] text-page hover:bg-ink/85" />
        </div>
      </Part>
      <Part id="try">
        <Head title="Try them before you pay">
          Each app runs in your browser, with sample data.
        </Head>
        <TryFirst />
      </Part>
      <Part id="faq">
        <div className="mx-auto max-w-[960px]">
          <Head title="Questions" className="text-center" />
          <Questions items={QUESTIONS} />
          <p className="mt-8 text-center text-[15px] text-ink-2">
            Something else? {more(`${REPO_URL}/issues`, "Ask on GitHub")}
          </p>
        </div>
      </Part>
      <Finale other={{ href: "/pro", label: "See Pro" }} />
    </div>
  );
}

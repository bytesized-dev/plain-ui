import Link from "next/link";

import { NOTIFY } from "@/lib/accounts";
import { COUNT } from "@/lib/catalog";
import { ICONS } from "@/lib/icons";
import { ON_SALE, REFUND_DAYS } from "@/lib/pricing";
import { FREE_APPS, FREE_APP_COUNT } from "@/lib/pro";
import { SCREEN_COUNT } from "@/lib/screens";

import type { QA } from "./faq";
import { Questions } from "./sales/questions";

const more = (href: string, words: string) => (
  <Link href={href} className="rounded-sm text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink focus-ring">
    {words}
  </Link>
);

/* What someone asks before they start. The pricing, refunds and license pages say the same, so change them together. */
const QUESTIONS: QA[] = [
  { q: "What is Plain UI?", a: "Ready-made screens, parts and whole apps for the web, as React code. You add the code to your project, and from then on it is yours to change." },
  { q: "What do I need to use it?", a: <>A React app with Tailwind CSS and shadcn. You install a part with one command, or your AI agent does it for you. {more("/docs/installation", "How to install")}</> },
  { q: "Can my AI agent use it?", a: <>Yes. Connect Claude Code, Codex, VS Code or another agent to our MCP server. It finds the free parts and gets the command that adds them. {more("/docs/mcp", "How to connect")}</> },
  { q: "Does a whole app work right away?", a: "Yes, with sample data, so you can click through all of it. Then you connect your own sign in, payments and database. Those are not included." },
  {
    q: "What is free, and what is Pro?",
    a: (
      <>
        The {FREE_APPS[0].title.toLowerCase()}, {SCREEN_COUNT} more screens, {COUNT + FREE_APP_COUNT.components} components and {ICONS.length} icons are free, also in products you sell. Pro adds the other whole apps with their blocks, the skills and many more screens, components and icons.{" "}
        {more("/pricing#compare", "See what Pro adds")}
      </>
    ),
  },
  ...(ON_SALE ? [] : [{ q: "When can I buy Pro?", a: NOTIFY ? <>Not yet, and there is no date. {more("/notify", "Get an email when you can")}</> : "Not yet, and there is no date." }]),
  { q: "Does Pro come with updates?", a: "Paid once, every future update is included. Paid yearly, new products and updates come while it runs. After that you keep the code you have." },
  { q: "Can I get a refund?", a: <>Yes, within {REFUND_DAYS} days of buying Pro. A yearly renewal is not paid back. {more("/refunds", "Refunds")}</> },
  { q: "What may I build with Pro?", a: <>As many apps as you like, for yourself and for clients, free or paid. One purchase is for one person, and the Pro code can&apos;t be shared or sold by itself. {more("/license", "License")}</> },
];

/** The questions near the end of the home page. */
export const HomeQuestions = () => <Questions items={QUESTIONS} />;

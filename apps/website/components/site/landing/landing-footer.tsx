import Link from "next/link";

import { PlainTile } from "@/components/blocks/plain-mark";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { ThisYear } from "@/components/site/this-year";
import { PRODUCT_CARDS } from "@/lib/showcase";
import { CHANGELOG } from "@/lib/site";
import { cn } from "@/lib/utils";

import { EndName } from "./end-name";
import { FooterLight } from "./footer-light";
import { SIDES } from "./look";

/* On a phone `wide` takes the whole row, its links in two columns, and `away` is not there: Products leads to all of them. */
const COLUMNS: { title: string; on?: "wide" | "away"; links: [href: string, label: string][] }[] = [
  {
    title: "Library",
    links: [
      ["/products", "Products"],
      ["/screens", "Screens"],
      ["/blocks", "Blocks"],
      ["/components", "Components"],
      ["/icons", "Icons"],
      ["/gradients", "Gradients"],
      ["/skills", "Skills"],
    ],
  },
  {
    title: "Docs",
    links: [
      ["/docs", "Introduction"],
      ["/docs/installation", "Installation"],
      ["/design-system", "Design system"],
      ["/docs/mcp", "MCP server"],
      ["/docs/faq", "FAQ"],
      ...(CHANGELOG ? ([["/docs/changelog", "Changelog"]] as [string, string][]) : []),
    ],
  },
  {
    title: "Plain UI",
    on: "wide",
    links: [
      ["/pro", "Pro"],
      ["/pricing", "Pricing"],
      ["/license", "License"],
      ["/refunds", "Refunds"],
      ["/privacy", "Privacy"],
      ["/terms", "Terms"],
    ],
  },
  { title: "Apps", on: "away", links: PRODUCT_CARDS.map(({ href, title }) => [href, title]) },
];

const LINK = "rounded-sm text-[14px] leading-[18px] text-ink-2 transition-colors hover:text-ink focus-ring";

/** The end of the landing page: a sheet that the light falls on, with every way on and our name in large letters. On a phone it fits in one view. */
export function LandingFooter() {
  return (
    <footer className="relative mt-[190px] px-2 [overflow-anchor:none] sm:mt-[230px] sm:px-6">
      <FooterLight />
      <div data-lit-top className="ld-end relative mx-auto max-w-[1392px] overflow-hidden rounded-t-[32px] sm:rounded-t-[40px]">
        <div className={`${SIDES} max-sm:px-5`}>
          <div className="grid gap-14 pt-9 sm:pt-16 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            {/* A phone just had these words and larger buttons, right above. */}
            <div className="max-sm:hidden">
              <PlainTile className="text-[44px]" />
              <p className="mt-6 max-w-[300px] text-[22px] leading-[1.22] font-medium tracking-[-0.035em] text-balance sm:text-[24px]">Finished screens for React. The code is yours.</p>
              <Link href="/docs/installation" className="mt-5 inline-flex items-center gap-2 rounded-sm text-[14px] font-medium focus-ring">
                Get started
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-y-11 lg:grid-cols-[1fr_1fr_1fr_auto]">
              {COLUMNS.map((column) => (
                <div key={column.title} className={cn(column.on === "wide" && "max-sm:col-span-2", column.on === "away" && "max-sm:hidden")}>
                  <h2 className="text-[14px] leading-[20px] font-medium">{column.title}</h2>
                  <ul role="list" className={cn("mt-4 grid gap-[13px]", column.on === "wide" && "max-sm:grid-flow-col max-sm:grid-cols-2 max-sm:grid-rows-3 max-sm:gap-x-8")}>
                    {column.links.map(([href, label]) => (
                      <li key={href} className="leading-[18px]">
                        <Link href={href} className={LINK}>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] sm:mt-16 text-ink-2">
            <p>
              © <ThisYear /> Plain UI
            </p>
            <p>Works with React and Tailwind CSS</p>
          </div>
        </div>
        <EndName />
      </div>
    </footer>
  );
}

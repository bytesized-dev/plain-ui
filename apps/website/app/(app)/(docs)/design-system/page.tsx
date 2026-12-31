import type { Metadata } from "next";
import Link from "next/link";

import { DocPage, docMeta } from "@/components/docs/doc";
import { GroupLabel } from "@/components/docs/tokens";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { FolderIcon } from "@/components/icons/folder";
import { PlusIcon } from "@/components/icons/plus";
import { SearchIcon } from "@/components/icons/search";
import { SlidersIcon } from "@/components/icons/sliders";
import { CATEGORIES, byCategory } from "@/lib/catalog";
import { TOKEN_COUNTS } from "@/lib/design-tokens";
import { DESIGN_PAGES } from "@/lib/pages";

export const metadata: Metadata = docMeta("/design-system");

/* A small drawing of each topic, made from the tokens it is about. */
const PREVIEWS: Record<string, React.ReactNode> = {
  "/design-system/colour": (
    <span className="flex items-center gap-3">
      <span className="flex -space-x-1.5">
        {["bg-page", "bg-fill", "bg-line-strong", "bg-ink-3", "bg-ink-2", "bg-ink"].map((c) => (
          <span key={c} className={`size-6 rounded-full ring-2 ring-canvas ${c}`} />
        ))}
      </span>
      <span className="flex gap-1">
        {["bg-ok", "bg-warn", "bg-danger"].map((c) => (
          <span key={c} className={`size-2 rounded-full ${c}`} />
        ))}
      </span>
    </span>
  ),
  "/design-system/typography": (
    <span className="flex items-baseline gap-2.5">
      <span className="text-[34px] leading-none font-semibold tracking-[-0.03em] text-ink">Aa</span>
      <span className="font-mono text-[22px] leading-none text-ink-2">01</span>
    </span>
  ),
  "/design-system/motion": (
    <svg viewBox="0 0 32 32" className="size-10 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M2 30 H30" className="text-line-strong" stroke="currentColor" />
      <path d="M2 30 C 8 4, 14 2, 30 2" />
    </svg>
  ),
  "/design-system/iconography": (
    <span className="flex items-center gap-3 text-ink-2 [&_svg]:size-5">
      {[SearchIcon, FolderIcon, PlusIcon].map((Drawn, at) => (
        <span key={at} data-icon-trigger>
          <Drawn />
        </span>
      ))}
    </span>
  ),
};

function Topics() {
  const topics = DESIGN_PAGES.filter((p) => p.href !== "/design-system");
  return (
    <div className="grid gap-5">
      <ul className="grid grid-cols-2 gap-3">
        {topics.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-card focus-ring"
            >
              <span aria-hidden className="grid h-[104px] place-items-center bg-canvas">
                {PREVIEWS[p.href]}
              </span>
              <span className="flex h-11 items-center justify-between gap-2 border-t border-line px-3.5">
                <span className="truncate text-[14px] font-medium text-ink">{p.title}</span>
                <span className="font-mono text-[12px] text-ink-2 tabular-nums">
                  {TOKEN_COUNTS[p.href]}
                  <span className="sr-only"> values</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/docs/theming"
        className="flex items-center gap-3.5 rounded-xl border border-line bg-surface p-4 shadow-card focus-ring"
      >
        <span aria-hidden data-icon-trigger className="grid size-9 shrink-0 place-items-center rounded-lg bg-fill text-ink-2">
          <SlidersIcon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] font-medium text-ink">Make it yours</span>
          <span className="mt-0.5 block text-[13.5px] leading-relaxed text-ink-2">
            Set your own accent, radius and fonts in your CSS, and every component follows.
          </span>
        </span>
        <span aria-hidden data-icon-trigger className="-m-2 shrink-0 p-2 text-ink-3">
          <ChevronRightIcon className="size-4" />
        </span>
      </Link>
    </div>
  );
}

function Primitives() {
  return (
    <div className="grid gap-6">
      {CATEGORIES.map((c) => (
        <div key={c.id} className="grid gap-2.5">
          <GroupLabel>
            {c.label} <span className="ml-1 font-mono text-[11.5px] font-normal tabular-nums">{byCategory(c.id).length}</span>
          </GroupLabel>
          <ul className="grid gap-0.5 rounded-xl border border-line bg-surface p-1 shadow-card sm:grid-cols-2">
            {byCategory(c.id).map((item) => (
              <li key={item.name}>
                <Link
                  href={`/components/${item.name}`}
                  className="group flex h-9 items-center justify-between gap-2 rounded-lg px-3 text-[14px] text-ink transition-colors hover:bg-hover focus-ring"
                >
                  <span className="truncate">{item.title}</span>
                  <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3 transition-colors group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  return <DocPage href="/design-system" demos={{ topics: <Topics />, primitives: <Primitives /> }} />;
}

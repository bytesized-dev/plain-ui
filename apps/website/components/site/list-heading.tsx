import type { ProductLogo } from "@/lib/product-logos";
import { cn } from "@/lib/utils";

import { LogoTile } from "./logo-tile";

/** The name over one part of a list: what it is, how many it has, and at the end the way to all of them. */
export function ListHeading({ id, title, count, logo, children, className }: { id: string; title: string; count?: number; /** Of the product it is about. */ logo?: ProductLogo; /** A link. */ children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3.5 flex min-h-7 items-center gap-2.5", className)}>
      {logo && <LogoTile logo={logo} className="size-7" />}
      <h2 id={id} className="min-w-0 truncate text-[18px] font-medium tracking-[-0.01em]">
        {title}
      </h2>
      {count !== undefined && <span className="text-[14px] text-ink-2 tabular-nums">{count.toLocaleString("en")}</span>}
      {children}
    </div>
  );
}

/** The look of the link at its end. */
export const HEADING_LINK = "ms-auto shrink-0 rounded-md py-1 text-[14px] text-ink-2 transition-colors hover:text-ink focus-ring";

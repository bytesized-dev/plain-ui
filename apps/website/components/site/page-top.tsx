import { GUTTER } from "./frame";
import { cn } from "@/lib/utils";

/** A page of the library: its title, one line, and under them the row of filters and what it lists. The way to Pro is in the bar above, so it has no button for that. */
export function CollectionPage({ title, text, actions, children }: { title: string; text: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="pt-5 pb-16 sm:pt-7 sm:pb-24">
      <PageTop title={title} text={text}>
        {actions}
      </PageTop>
      <div className="mt-6 sm:mt-8">{children}</div>
    </div>
  );
}

/** The top of a page that lists things: compact left-aligned header inside the unified app shell. */
export function PageTop({ title, text, children, className }: { title: string; text: React.ReactNode; /** The buttons. */ children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn(GUTTER, "flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="min-w-0 max-w-2xl">
        <h1 className="text-[min(7vw,32px)] leading-[1.15] font-medium tracking-[-0.03em] text-balance">{title}</h1>
        <p className="mt-1.5 text-[15px] leading-snug text-balance text-ink-2 sm:text-[15.5px]">{text}</p>
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}

import { HELLO, ROOM, SIDES, TEXT, TITLE } from "@/components/site/landing/look";
import { Reveal } from "@/components/site/motion";
import { cn } from "@/lib/utils";

/** One part of the Pro or the Pricing page, in the column of the landing page. It fades up as it scrolls in. */
export function Part({ id, className, wide, children }: { id: string; className?: string; /** What is in it runs past the column, to the edge of the window. */ wide?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={cn("relative scroll-mt-4", ROOM, !wide && SIDES, className)}>
      <Reveal>{children}</Reveal>
    </section>
  );
}

/** The title of a part, and one line under it where the title can't say it alone. */
export function Head({ title, children, className }: { title: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("mb-7 sm:mb-10", className)}>
      <h2 className={TITLE}>{title}</h2>
      {children && <p className={cn(TEXT, "mt-3 sm:mt-3.5")}>{children}</p>}
    </header>
  );
}

/** The first words of a page. */
export function Hello({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header className={cn(SIDES, "pt-11 text-center sm:pt-16")}>
      <h1 className={HELLO}>{title}</h1>
      <p className={cn(TEXT, "mx-auto mt-4 max-w-[34em] text-balance")}>{children}</p>
    </header>
  );
}

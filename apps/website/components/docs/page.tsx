import { Fragment } from "react";
import Link from "next/link";

import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { WHOLE_PAGES } from "@/lib/ahead";
import type { Prop } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { OnThisPage } from "./on-this-page";

export type DocSection = { id: string; title: string; body: React.ReactNode };
type Step = { href: string; title: string };

/** One page of the docs or the design system: title, sections, and previous and next, with the list of its sections beside it. */
export function DocShell({
  group,
  title,
  text,
  action,
  top,
  sections,
  prev,
  next,
}: {
  /** The part of the site it is in, over the title. */
  group: string;
  title: string;
  text: string;
  /** Beside the title. */
  action?: React.ReactNode;
  /** Content between the intro and the first section. It has no heading. */
  top?: React.ReactNode;
  sections: DocSection[];
  prev?: Step;
  next?: Step;
}) {
  return (
    <div data-doc className="flex w-full gap-10 px-5 pt-10 pb-24 sm:px-8 lg:pt-12 xl:pr-6">
      <article className="mx-auto w-full max-w-[760px] min-w-0">
        <div className="border-b border-line pb-9">
          {/* The breadcrumb in the bar says it on a wide window. */}
          <p className="mb-3 text-[13px] text-ink-2 lg:hidden">{group}</p>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <h1 className="text-[min(7vw,32px)] leading-[1.15] font-medium tracking-[-0.03em] text-balance">{title}</h1>
            {action}
          </div>
          <p className="mt-3.5 max-w-[60ch] text-[16.5px] leading-relaxed text-ink-2">{text}</p>
        </div>

        {/* Where there is no room for the list beside the page. */}
        {sections.length > 1 && <JumpLinks sections={sections} />}

        {top && <div className="mt-9 grid max-w-[760px] gap-5 text-[15px] leading-relaxed text-ink-2 [&>*]:min-w-0">{top}</div>}

        <div className="mt-10 grid max-w-[760px] gap-14">
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id} className="scroll-mt-8 text-[21px] font-semibold tracking-[-0.02em]">
                <a href={`#${s.id}`} className="rounded-sm hover:text-ink-2 focus-ring">
                  {s.title}
                </a>
              </h2>
              <div className="mt-4 grid gap-5 text-[15px] leading-relaxed text-ink-2 [&>*]:min-w-0">{s.body}</div>
            </section>
          ))}
        </div>

        {(prev || next) && (
          <nav aria-label="More pages" className="mt-20 grid max-w-[760px] gap-3 sm:grid-cols-2">
            {prev && <PagerLink step={prev} dir="prev" />}
            {next && <PagerLink step={next} dir="next" />}
          </nav>
        )}
      </article>

      {/* Its place stays also on a page with one section, so every title starts at the same spot. */}
      <div className="hidden w-[192px] shrink-0 xl:block">{sections.length > 1 && <OnThisPage sections={sections.map(({ id, title }) => ({ id, title }))} />}</div>
    </div>
  );
}

function PagerLink({ step, dir }: { step: Step; dir: "prev" | "next" }) {
  const Arrow = dir === "prev" ? ArrowLeftIcon : ArrowRightIcon;
  return (
    <Link
      href={step.href}
      rel={dir}
      prefetch={WHOLE_PAGES ? false : undefined}
      className={cn(
        "flex min-w-0 items-center gap-3.5 rounded-xl border border-line bg-surface px-4 py-3.5 shadow-card focus-ring",
        dir === "next" && "flex-row-reverse text-right sm:col-start-2",
      )}
    >
      {/* The arrow moves under the pointer on itself, so the card stands still. */}
      <span data-icon-trigger className="grid size-8 shrink-0 place-items-center rounded-full bg-fill text-ink-3">
        <Arrow className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] text-ink-2">{dir === "prev" ? "Previous" : "Next"}</span>
        <span className={cn("mt-0.5 flex items-center gap-2 text-[15px] font-medium text-ink", dir === "next" && "justify-end")}>
          <span className="truncate">{step.title}</span>
        </span>
      </span>
    </Link>
  );
}

/** Links to the sections of a page, on a window too narrow for the list beside it. */
function JumpLinks({ sections }: { sections: DocSection[] }) {
  return (
    <nav data-jump aria-label="Sections" className="mt-6 flex flex-wrap gap-2 xl:hidden">
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className="rounded-pill border border-line bg-surface px-3 py-1 text-[13px] text-ink-2 transition-colors hover:bg-hover hover:text-ink focus-ring"
        >
          {s.title}
        </a>
      ))}
    </nav>
  );
}

/** A smaller heading inside a section. With an `id`, a link can open the page at it. */
export function Sub({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 [&>*]:min-w-0">
      <h3 id={id} className="scroll-mt-8 text-[15.5px] font-medium text-ink">
        {id ? (
          <a href={`#${id}`} className="rounded-sm hover:text-ink-2 focus-ring">
            {title}
          </a>
        ) : (
          title
        )}
      </h3>
      {children}
    </div>
  );
}

/** A link in running text. */
export function A({ href, children }: { href: string; children: React.ReactNode }) {
  const className = "rounded-sm text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand focus-ring";
  if (href.startsWith("#"))
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  return href.startsWith("/") ? (
    <Link href={href} prefetch={WHOLE_PAGES ? false : undefined} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="grid gap-2">
      {items.map((item, n) => (
        <li key={n} className="relative pl-5 before:absolute before:top-[0.7em] before:left-1 before:size-1 before:rounded-full before:bg-ink-3">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A table on a card, with fixed column widths so rows line up across tables. */
export function Table({ head, cols, children }: { head: string[]; cols: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-card">
      <table className="w-full min-w-[600px] table-fixed text-left">
        <colgroup>
          {cols.map((w, i) => (
            <col key={i} style={{ width: w }} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b border-line text-[12.5px] text-ink-2">
            {head.map((h) => (
              <th key={h} className="h-10 px-4 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[13.5px] [&_td]:px-4 [&_td]:py-2.5 [&_td]:align-top [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-b-0">
          {children}
        </tbody>
      </table>
    </div>
  );
}

/** The props of a component, screen or icon. */
export function PropsTable({ props, cols = ["19%", "33%", "16%", "32%"] }: { props: Prop[]; cols?: string[] }) {
  return (
    <Table head={["Prop", "Type", "Default", "What it does"]} cols={cols}>
      {props.map(([prop, type, fallback, text]) => (
        <tr key={prop}>
          <td className="font-mono text-[12.5px] text-ink">{prop}</td>
          <td className="font-mono text-[12px] leading-relaxed break-words">{type}</td>
          <td className="font-mono text-[12px] break-words">{fallback || <span className="text-ink-2">none</span>}</td>
          <td>{text}</td>
        </tr>
      ))}
    </Table>
  );
}

/** Names in a sentence: "Avatar, Button and Card". */
export function Names({ names, children }: { names: readonly string[]; children: (name: string) => React.ReactNode }) {
  return names.map((name, n) => (
    <Fragment key={name}>
      {n > 0 && (n === names.length - 1 ? " and " : ", ")}
      {children(name)}
    </Fragment>
  ));
}

import Link from "next/link";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { ProBadge } from "@/components/site/pro-badge";
import { Thumb } from "@/components/site/thumb";
import { Badge } from "@/components/ui/badge";
import { WHOLE_PAGES } from "@/lib/ahead";
import { day, type ChangelogEntry, type Row } from "@/lib/docs/changelog";
import { library } from "@/lib/library";
import { pictureFiles } from "@/lib/releases";
import { cn } from "@/lib/utils";

import { Text } from "./blocks";
import { CopyPage } from "./copy-page";
import { List } from "./page";

/* On the server, once: the picture of each thing, and whether it is Pro. */
const THINGS = new Map(library().map(({ href, thumb, pro }) => [href, { thumb, pro }]));

/** How many rows of a kind show before the rest folds away. */
const ROWS = 6;

/** What shipped and when. Each release has its date beside it, which stays in the window while someone reads. */
export function Changelog({ title, text, entries }: { title: string; text: string; entries: ChangelogEntry[] }) {
  return (
    <div data-doc className="mx-auto w-full max-w-[1080px] px-5 pt-10 pb-24 sm:px-8 lg:pt-12">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-line pb-9">
        <div>
          <h1 className="text-[min(7vw,32px)] leading-[1.15] font-medium tracking-[-0.03em]">{title}</h1>
          <p className="mt-3.5 text-[16.5px] leading-relaxed text-ink-2">{text}</p>
        </div>
        <CopyPage href="/docs/changelog" />
      </header>
      {entries.map((entry, n) => (
        <Release key={entry.id} entry={entry} first={n === 0} />
      ))}
    </div>
  );
}

function Release({ entry: { id, version, date, title, image, intro, highlights, groups, lists }, first }: { entry: ChangelogEntry; first: boolean }) {
  return (
    <article aria-labelledby={id} className={cn("grid gap-x-10 gap-y-5 py-12 lg:grid-cols-[160px_minmax(0,1fr)] lg:py-16", !first && "border-t border-line")}>
      <div className="flex items-center gap-3 self-start text-[14px] text-ink-2 lg:sticky lg:top-24 lg:flex-col lg:items-start lg:gap-2.5 lg:pt-1.5">
        {version && <Badge className="font-mono tabular-nums">{version}</Badge>}
        {date ? <time dateTime={date}>{day(date)}</time> : <span>Next release</span>}
      </div>

      <div className="min-w-0">
        <h2 id={id} className="scroll-mt-24 text-[clamp(26px,3.2vw,34px)] leading-[1.15] font-medium tracking-[-0.03em] text-balance">
          <a href={`#${id}`} className="rounded-sm focus-ring">
            {title}
          </a>
        </h2>
        {intro && (
          <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-ink-2">
            <Text>{intro}</Text>
          </p>
        )}
        {image && <Picture name={image} eager={first} className="mt-8" />}

        {highlights.length > 0 && (
          <div className={cn("mt-12 grid gap-x-6 gap-y-11", highlights.length > 1 && "sm:grid-cols-2")}>
            {highlights.map((one, n) => (
              <section key={one.title} className="min-w-0" aria-labelledby={`${id}-highlight-${n + 1}`}>
                <Picture name={one.image} />
                <h3 id={`${id}-highlight-${n + 1}`} className="mt-5 scroll-mt-24 text-[17px] font-medium tracking-[-0.015em]">
                  {one.title}
                </h3>
                <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-ink-2 [&_code]:wrap-anywhere [&_code]:whitespace-normal">
                  <Text>{one.text}</Text>
                </p>
              </section>
            ))}
          </div>
        )}

        {/* What someone has to act on comes before what they may like. */}
        <Lists lists={lists.filter(isBreaking)} />
        {groups.map(({ id, title, rows }) => (
          <Part key={id} id={id} title={title} count={rows.length}>
            <Rows rows={rows.slice(0, ROWS)} />
            {rows.length > ROWS && (
              <details className="group flex flex-col-reverse">
                {/* Turned around, so the button is under the rows it opened. A browser that can't do that keeps it over them. */}
                <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-pill py-2 text-[14px] text-ink-2 transition-colors hover:text-ink focus-ring [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Show {rows.length - ROWS} more</span>
                  <span className="hidden group-open:inline">Show fewer</span>
                  <ChevronDownIcon play="none" className="size-4 transition-transform duration-(--motion-base) group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <Rows rows={rows.slice(ROWS)} />
              </details>
            )}
          </Part>
        ))}

        <Lists lists={lists.filter((list) => !isBreaking(list))} />
      </div>
    </article>
  );
}

const isBreaking = ({ id }: { id: string }) => id.endsWith("-breaking");

function Lists({ lists }: Pick<ChangelogEntry, "lists">) {
  return lists.map(({ id, title, lines }) => (
    <Part key={id} id={id} title={title}>
      <div className="max-w-[68ch] pt-1 text-[14.5px] leading-relaxed text-ink-2 [&_code]:wrap-anywhere [&_code]:whitespace-normal [&_li]:min-w-0">
        <List items={lines.map((line) => <Text key={line}>{line}</Text>)} />
      </div>
    </Part>
  ));
}

function Part({ id, title, count, children }: { id: string; title: string; count?: number; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h3 id={id} className="mb-2.5 scroll-mt-24 text-[17px] font-medium tracking-[-0.015em]">
        {title}
        {count && count > 1 && <span className="ml-2 font-normal text-ink-3 tabular-nums">{count}</span>}
      </h3>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="-mx-2.5">
      {rows.map(({ name, text, href }) => {
        const thing = THINGS.get(href);
        const about = (
          <>
            <span className="relative block aspect-[8/5] w-[88px] shrink-0 overflow-hidden rounded-lg bg-fill after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-line sm:w-[104px]">
              {thing?.thumb && <Thumb {...thing.thumb} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[15px] font-medium text-ink">
                <span className="truncate">{name}</span>
                {thing?.pro && <ProBadge small />}
              </span>{" "}
              <span className="mt-0.5 line-clamp-2 text-[14px] leading-normal text-ink-2">{text}</span>
            </span>
          </>
        );
        return (
          <li key={`${href} ${text}`}>
            {/* An old release can name something that is gone since. It keeps its row, without a link to nowhere. */}
            {thing ? (
              <Link href={href} prefetch={WHOLE_PAGES ? false : undefined} className="flex items-center gap-4 rounded-xl p-2.5 focus-ring">
                {about}
                <span data-icon-trigger className="-m-2 p-2 text-ink-3">
                  <ChevronRightIcon className="size-4" />
                </span>
              </Link>
            ) : (
              <span className="flex items-center gap-4 p-2.5">{about}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** A picture of a release in the mode of the site. The words beside it say what it is. */
function Picture({ name, eager, className }: { name: string; eager?: boolean; className?: string }) {
  const [light, dark] = pictureFiles(name);
  return (
    <span className={cn("relative block overflow-hidden rounded-xl bg-fill after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-line sm:rounded-card", className)}>
      {[
        [light, "dark:hidden"],
        [dark, "hidden dark:block"],
      ].map(([src, mode]) => (
        /* Small files already, so there is nothing for an image service to do. The hidden one never loads: both are lazy. */
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} width={1600} height={1000} alt="" loading="lazy" fetchPriority={eager ? "high" : undefined} decoding="async" draggable={false} className={cn("h-auto w-full", mode)} />
      ))}
    </span>
  );
}

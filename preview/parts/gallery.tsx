"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "@/components/ui/empty-state";
import { SearchField } from "@/components/ui/search-field";

import { Links } from "./page";

/** `words` is what else finds it, beside its label. */
export type Item = { href: string; label: string; words?: string };
/** `extra` is what only a search lists, because a page of its own shows it all. */
export type Shelf = { id: string; title: string; count: number; groups: { title: string; items: Item[] }[]; extra?: Item[] };

/** Everything in the kit, with a search over it. The words stay in the address, so Back brings them back. */
export function Gallery({ shelves }: { shelves: Shelf[] }) {
  const params = useSearchParams();
  return <Shelves shelves={shelves} start={params.get("q") ?? ""} />;
}

export function Shelves({ shelves, start = "" }: { shelves: Shelf[]; start?: string }) {
  const [query, setQuery] = useState(start);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (item: Item) => words.every((word) => `${item.label} ${item.href} ${item.words ?? ""}`.toLowerCase().includes(word));

  const shown = shelves
    .map((shelf) => ({
      ...shelf,
      groups: [...shelf.groups, ...(words.length && shelf.extra ? [{ title: "Found by name", items: shelf.extra }] : [])]
        .map((group) => ({ ...group, items: words.length ? group.items.filter(fits) : group.items }))
        .filter((group) => group.items.length),
    }))
    .filter((shelf) => shelf.groups.length);
  const found = shown.reduce((sum, shelf) => sum + shelf.groups.reduce((all, group) => all + group.items.length, 0), 0);

  function search(next: string) {
    setQuery(next);
    window.history.replaceState(null, "", next ? `?q=${encodeURIComponent(next)}` : window.location.pathname);
  }

  return (
    <>
      <SearchField aria-label="Search the kit" placeholder="Search the kit" value={query} onValueChange={search} className="mt-6 max-w-sm" />
      <p role="status" className="mt-3 text-ink-2 empty:hidden">
        {words.length > 0 && found > 0 && `${found} found`}
      </p>
      {!words.length && (
        <nav aria-label="Kinds" className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {shelves.map(({ id, title, count }) => (
            <a key={id} href={`#${id}`} className="rounded-lg text-ink-2 focus-ring hover:text-ink">
              {title} <span className="text-ink-3 tabular-nums">{count}</span>
            </a>
          ))}
        </nav>
      )}
      {shown.map(({ id, title, groups }) => (
        <section key={id} id={id} className="mt-12 scroll-mt-6">
          <h2 className="text-lg font-medium">{title}</h2>
          {groups.map((group) => (
            <Links key={group.title} title={group.title} items={group.items} />
          ))}
        </section>
      ))}
      {!shown.length && (
        <EmptyState className="mt-12">
          <EmptyStateTitle asChild>
            <h2>Nothing found</h2>
          </EmptyStateTitle>
          <EmptyStateDescription>Try another word, such as date, sign in or table.</EmptyStateDescription>
        </EmptyState>
      )}
    </>
  );
}

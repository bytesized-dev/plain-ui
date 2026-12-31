"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { find } from "@/lib/find";
import type { LibraryCard } from "@/lib/latest";
import { isOnList } from "@/lib/list-match";
import { setListPage, writeListQuery, type ListPage } from "@/lib/list-query";
import type { ProductLogo } from "@/lib/product-logos";
import { useLibrary } from "@/lib/use-library";
import { upTo } from "./more-on-scroll";
import { useListParams } from "@/lib/use-list-params";
import { cn } from "@/lib/utils";

import { ACCESS, CollectionBar, type Access } from "./collection-bar";
import { GALLERY, GUTTER } from "./frame";
import { ItemCards } from "./item/item-cards";
import { useKeptPlace } from "./keep-place";
import { LibraryCardItem, cardPlaceholders, nameOf } from "./library-card";
import { HEADING_LINK, ListHeading } from "./list-heading";
import { ListNote } from "./list-note";
import { MoreOnScroll } from "./more-on-scroll";
import { useColumns } from "./use-columns";

type ListProps = ListPage & {
  /** Every card of the page, the newest first. */
  cards: LibraryCard[];
  /** The groups, each with a page of its own. */
  groups: { id: string; label: string; title: string; href: string; pro: boolean; /** Free and Pro. */ mixed?: boolean; /** Of the product it is. */ logo?: ProductLogo }[];
  /** The group whose page this is. Left out, it is the page with all of them. */
  at?: string;
};
type Asked = { query: string; show: Access; sort: "latest" | "name" };

const SORT = [
  { id: "latest", label: "Latest" },
  { id: "name", label: "A to Z" },
] as const;
/* All blocks stand by their product. */
const SORT_PRODUCTS = [{ id: "latest", label: "By product" }, SORT[1]] as const;

/** How many it shows at first, and how many more come at a time. It is whole rows, whatever fits in one. */
const STEP = 24;

/* The list that grew last, and how far. It is kept outside the page, so that going back to it finds the same place. */
let kept = { what: "", count: STEP };

/* The ones that can be read at the size of a card come first in a row, before a bar as wide as a page. */
const isEasy = ({ pictures }: LibraryCard) => !!pictures?.light && pictures.light.width <= 800 && pictures.light.height >= 260;
const easyFirst = (cards: LibraryCard[]) => [...cards.filter(isEasy), ...cards.filter((card) => !isEasy(card))];

/** What the address asks for: ?show=free, ?sort=name and the words of the search in ?q=. */
const read = (params: { get(name: string): string | null }): Asked => ({
  query: (params.get("q") ?? "").trim(),
  show: ACCESS.find(({ id }) => id === params.get("show"))?.id ?? "all",
  sort: SORT.find(({ id }) => id === params.get("sort"))?.id ?? "latest",
});

/** The pictures of a page with every screen or block, and the row that narrows and sorts them. All it knows is in the address, so a link and the Back button bring the same list. */
export function LibraryList(props: ListProps) {
  return (
    <Suspense fallback={<List {...props} query="" show="all" sort="latest" />}>
      <Live {...props} />
    </Suspense>
  );
}

function Live(props: ListProps) {
  const { kind, group } = props;
  const home = props.groups.find(({ id }) => id === props.at)?.href ?? `/${kind}s`;
  const here = usePathname() === home;
  /* While something of the list is open over it, the search is the one of the whole site. */
  useEffect(() => (here ? setListPage({ kind, group }) : undefined), [here, kind, group]);
  return <List {...props} {...read(useListParams(home))} />;
}

function List({ kind, group, cards, groups, at, query, show, sort }: ListProps & Asked) {
  const { entries, failed, want } = useLibrary();
  /* The field has what was typed, spaces and all. The address has it trimmed, and the search of the site writes it too. */
  const [typed, setTyped] = useState(query);
  const [seen, setSeen] = useState(query);
  if (seen !== query) {
    setSeen(query);
    if (query !== typed.trim()) setTyped(query);
  }
  /* Back comes to the same words, and keeps the place it had. */
  const shown = useRef(query);
  useEffect(() => {
    if (query) want();
    if (shown.current === query) return;
    shown.current = query;
    /* The matches start at the top, wherever the page was. */
    if (query) window.scrollTo({ top: 0, behavior: "instant" });
  }, [query, want]);

  const all = useMemo((): LibraryCard[] => {
    if (!query) return cards;
    return entries ? find(entries, query).hits.flatMap(({ entry }) => (isOnList({ kind, group }, entry) ? [entry] : [])) : [];
  }, [cards, entries, query, kind, group]);
  const listed = all.filter((card) => show === "all" || card.pro === (show === "pro"));
  if (sort === "name") listed.sort((a, b) => a.title.localeCompare(b.title));

  /* A block has a plain name, such as "Sign in form", so a list with the ones of every product says which each is from. */
  const many = kind === "block" && !at;
  const productOf = ({ href }: LibraryCard) => (many ? groups.find(({ id }) => href.startsWith(`/products/${id}/`)) : undefined);
  /* Without a search each product has a row of its own, with the way to all of its blocks. */
  const [box, columns] = useColumns<HTMLElement>();
  const rows =
    many && !query && sort === "latest"
      ? groups.map((group) => ({ group, all: listed.filter((card) => productOf(card) === group) })).filter(({ all }) => all.length).map(({ group, all }) => ({ group, count: all.length, cards: easyFirst(all).slice(0, columns === 2 ? 4 : 3) }))
      : undefined;
  const open = rows?.flatMap(({ cards }) => cards) ?? listed;

  function pick(asked: Partial<Record<"show" | "sort", string>>) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(asked)) {
      if (!value || value === "all" || value === "latest") url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    /* Not a step for the Back button. */
    window.history.replaceState(null, "", url);
  }

  /* Another list starts at its top again. */
  const what = `${kind} ${at} ${query} ${show} ${sort}`;
  const [grown, setGrown] = useState(kept);
  const count = grown.what === what ? grown.count : STEP;
  useEffect(() => {
    kept = grown;
  }, [grown]);
  useKeptPlace(grown, setGrown);

  const mixed = cards.some(({ pro }) => pro) && cards.some(({ pro }) => !pro);
  const noun = `${kind}s`;
  return (
    /* The same cards come in another order, and the browser would follow one of them away from the top. */
    <div className="[overflow-anchor:none]">
      <CollectionBar
        category={{
          label: kind === "screen" ? "Category" : "Product",
          picked: at ?? "all",
          choices: [{ id: "all", label: kind === "screen" ? "All categories" : "All products", href: `/${noun}` }, ...groups.filter((one) => one.id === at || show === "all" || one.mixed || one.pro === (show === "pro"))],
        }}
        search={{ value: typed, label: `Search ${noun}`, onChange: (words) => (setTyped(words), writeListQuery(words)) }}
        filters={[
          ...(mixed ? [{ label: "Access", picked: show, usual: "all", choices: ACCESS, onPick: (show: string) => pick({ show }) }] : []),
          { label: "Sort", picked: sort, usual: "latest", choices: many ? SORT_PRODUCTS : SORT, onPick: (sort: string) => pick({ sort }) },
        ]}
      />
      <section ref={box} aria-label={query ? `Matches for ${query}` : `Every ${kind}`} className={cn(GUTTER, "@container pt-4")}>
        <p role="status" className={cn("text-[14px] text-ink-2 tabular-nums", query ? "mb-4" : "sr-only")}>
          {(!query || entries) && `${listed.length} ${listed.length === 1 ? kind : noun}`}
        </p>
        {listed.length > 0 ? (
          <>
            <ItemCards kind={kind === "screen" ? "screen" : "part"} items={open.map((card) => ({ name: nameOf(card)!, title: card.title, mode: card.mode, pro: card.pro, ...(kind === "block" && { of: "block" as const, size: card.pictures?.light }) }))} onReach={(name) => setGrown({ what, count: upTo(open.findIndex(({ href }) => href.endsWith(`/${name}`)), STEP) })}>
              {rows ? (
                rows.map(({ group, count, cards }, row) => (
                  <section key={group.id} aria-labelledby={`group-${group.id}`} className={cn(row > 0 && "mt-12")}>
                    <ListHeading id={`group-${group.id}`} title={group.title.replace(/ blocks$/, "")} count={count} logo={group.logo}>
                      <Link href={group.href} className={HEADING_LINK}>
                        See all<span className="sr-only"> blocks of the {group.title.replace(/ blocks$/, "")}</span>
                      </Link>
                    </ListHeading>
                    <ul role="list" className={GALLERY}>
                      {cards.map((card, n) => (
                        <LibraryCardItem key={card.href} card={card} eager={row === 0 && n < 3} logo={group.logo} />
                      ))}
                    </ul>
                  </section>
                ))
              ) : (
                <ul role="list" className={GALLERY}>
                  {listed.slice(0, count).map((card, n) => (
                    <LibraryCardItem key={card.href} card={card} eager={!query && n < 3} logo={productOf(card)?.logo} meta={productOf(card)?.label} />
                  ))}
                </ul>
              )}
            </ItemCards>
            {!rows && listed.length > STEP && (
              <MoreOnScroll
                key={what}
                shown={Math.min(count, listed.length)}
                total={listed.length}
                /* They came with the page. */
                ready
                onWant={() => {}}
                onMore={() => setGrown({ what, count: count + STEP })}
                grid={GALLERY}
                /* As many as the widest row has. */
                skeletons={cardPlaceholders(kind === "block", 3)}
                className="mt-7 sm:mt-9"
              />
            )}
          </>
        ) : (
          <ListNote>
            {!query || entries ? (
              all.length ? (
                <>
                  {all.length === 1 ? `One ${kind} fits, but the filter leaves it out.` : `${all.length} ${noun} fit, but the filter leaves them out.`}
                  <Button size="sm" variant="secondary" onClick={() => pick({ show: "all" })}>
                    Show {all.length === 1 ? "it" : "them"}
                  </Button>
                </>
              ) : (
                <>
                  {`No ${kind} here fits. Try a word for what it does.`}
                  <Button size="sm" variant="secondary" onClick={() => (setTyped(""), writeListQuery(""), pick({ show: "all" }))}>
                    Show all
                  </Button>
                </>
              )
            ) : failed ? (
              <>
                The list did not load.
                <Button size="sm" variant="secondary" onClick={want}>
                  Try again
                </Button>
              </>
            ) : (
              "Searching"
            )}
          </ListNote>
        )}
      </section>
    </div>
  );
}

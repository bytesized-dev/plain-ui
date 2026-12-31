"use client";

import { useDeferredValue, useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { sayAddress, stay } from "@/lib/address";
import { COMPONENT_GROUPS, type ComponentGroup } from "@/lib/component-groups";
import { rankIcons } from "@/lib/icon-search";
import type { Pictures } from "@/lib/pro";
import type { ProductLogo } from "@/lib/product-logos";
import { cn } from "@/lib/utils";

import { GALLERY, GUTTER } from "./frame";
import { ACCESS, CollectionBar, type Access } from "./collection-bar";
import { ComponentPreview, hasOwnCard, PREVIEW, ProPreview, ProductSample } from "./component-preview";
import { ItemCards } from "./item/item-cards";
import { CardName } from "./library-card";
import { HEADING_LINK, ListHeading } from "./list-heading";
import { ListNote } from "./list-note";
import { LogoTile } from "./logo-tile";
import { MoreOnScroll, upTo } from "./more-on-scroll";
import { ProBadge } from "./pro-badge";
import { useColumns } from "./use-columns";
import { useKeptPlace } from "./keep-place";

export type ComponentCard = { name: string; title: string; words: string; href: string; /** Its category, or its product. */ group: string; /** It comes with Pro. */ pro?: boolean; /** For one of Pro or of a product, which runs in the live demos. */ pictures?: Pictures };
export type ProductGroup = { id: string; label: string; /** Its name beside something else. */ short: string; href: string; pro: boolean; logo: ProductLogo; /** Pictures of a few of its parts. */ sample: Pictures[] };
type Part = { id: string; label: string; count: number; cards: ComponentCard[]; logo?: ProductLogo; /** What is after # for all of it, where it shows only a few. */ all?: string; /** The page of the product. */ app?: string };

/* As many in a row as the panel has room for, so it follows the sidebar. */
const GRID = "grid grid-cols-1 gap-x-5 gap-y-7 @lg:grid-cols-2 @4xl:grid-cols-3 sm:gap-y-9";
const STEP = 24;

/* What it is called where it opens (item/item-cards.tsx). A part of a product has its product in it. */
const nameOf = ({ href }: ComponentCard) => href.replace(/^\/\w+\//, "");
const groupOf = ({ group, href }: ComponentCard): ComponentGroup => (group === "animated" ? "animated" : href.startsWith("/products/") ? "products" : "plain-ui");
const inAccess = (show: Access) => (card: ComponentCard) => show === "all" || !!card.pro === (show === "pro");

/* What stands for a group where all of them are in sight: parts that say at once what is in it. */
const SHOWN: Partial<Record<ComponentGroup, string[]>> = { "plain-ui": ["button", "command", "trend-chart", "calendar"], animated: ["quiet-dial", "upload-tray", "setup-steps", "date-ribbon"] };

/* What the list shows. It is kept outside the page, so that going back to it finds the same place. */
let kept = { at: "", show: "all" as Access, query: "", grown: { what: "", count: STEP } };

/**
 * Every component in three groups: the ones of Plain UI, the animated ones and the ones of the products. With no group picked it
 * shows a few of each, and a card for each product. `at` is what is picked: a group, or a category or a product in one.
 */
export function ComponentList({ cards, categories, products }: { cards: ComponentCard[]; categories: { id: string; label: string }[]; products: ProductGroup[] }) {
  const [at, setAt] = useState(kept.at);
  const [show, setShow] = useState(kept.show);
  const [query, setQuery] = useState(kept.query);
  const [grown, setGrown] = useState(kept.grown);
  const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
    kept = { at, show, query, grown };
  }, [at, show, query, grown]);
  useKeptPlace(grown, setGrown);
  /*
   * All it knows is in the address, as /components?show=free#forms, so a link and Back bring the same list. Older links have
   * ?type=animated or ?type=basic, which are groups now. While a component is open over the list, the address is the one of that.
   */
  const here = usePathname() === "/components";
  const [box, columns] = useColumns<HTMLDivElement>(here);
  const read = useEffectEvent(() => {
    const known = [...COMPONENT_GROUPS, ...categories, ...products].map(({ id }) => id as string);
    const id = window.location.hash.slice(1);
    const asks = new URLSearchParams(window.location.search);
    const type = asks.get("type");
    setAt(known.includes(id) ? id : type === "basic" ? "plain-ui" : type === "animated" ? type : "");
    setShow(ACCESS.find((one) => one.id === asks.get("show"))?.id ?? "all");
    setQuery(asks.get("q") ?? "");
  });
  useEffect(() => {
    if (!here) return;
    const again = (event?: Event) => {
      read();
      /* A press on a link to another group (lib/address.ts). Back and Forward have a place of their own. */
      if (event && !event.isTrusted) window.scrollTo({ top: 0, behavior: "instant" });
    };
    const soon = requestAnimationFrame(() => again());
    window.addEventListener("hashchange", again);
    return () => {
      cancelAnimationFrame(soon);
      window.removeEventListener("hashchange", again);
    };
  }, [here]);
  const write = useEffectEvent(() => {
    if (window.location.pathname !== "/components") return;
    const asks = new URLSearchParams(window.location.search);
    asks.delete("type");
    for (const [key, value] of [["q", query.trim()], ["show", show === "all" ? "" : show]]) {
      if (value) asks.set(key, value);
      else asks.delete(key);
    }
    const url = `/components${asks.size ? `?${asks}` : ""}${at && `#${at}`}`;
    if (url === window.location.pathname + window.location.search + window.location.hash) return;
    window.history.replaceState(null, "", url);
    sayAddress();
  });
  /* A browser refuses an address for every letter of a long word. What someone presses in the list comes after it too. */
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    /* A quick Back moves the address first, and it is the one that is right then. */
    const from = window.location.href;
    const soon = setTimeout(() => window.location.href === from && write(), 200);
    const press = () => write();
    window.addEventListener("click", press, true);
    return () => {
      clearTimeout(soon);
      window.removeEventListener("click", press, true);
    };
  }, [at, show, query]);

  /* A press on such a link takes the link itself away, so the group that is picked now gets the focus. */
  const went = useRef(false);
  const goTo = (event: React.MouseEvent<HTMLAnchorElement>) => void (went.current = stay(event));
  useEffect(() => {
    if (went.current) bar.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.focus({ preventScroll: true });
    went.current = false;
  }, [at]);

  const product = products.find(({ id }) => id === at);
  const category = categories.find(({ id }) => id === at);
  const group = product ? "products" : category ? "plain-ui" : (at as ComponentGroup | "");
  const asked = useDeferredValue(query.trim());
  const open = cards.filter(inAccess(show));
  const of = (id: string) => open.filter((card) => card.group === id);
  const inGroup = (id: ComponentGroup) => open.filter((card) => groupOf(card) === id);
  const offered = product || category ? of(at) : group ? inGroup(group) : open;

  /* A row of the first page is always whole. */
  const row = columns === 2 ? 4 : 3;
  function parts(): Part[] {
    if (asked) {
      const found = rankIcons(offered, asked);
      return COMPONENT_GROUPS.map(({ id, label }) => ({ id, label, cards: found.filter((card) => groupOf(card) === id) })).map((part) => ({ ...part, count: part.cards.length }));
    }
    if (group === "animated") return [{ id: group, label: "", count: offered.length, cards: offered }];
    if (group === "plain-ui") return categories.map(({ id, label }) => ({ id, label, cards: offered.filter((card) => card.group === id) })).map((part) => ({ ...part, count: part.cards.length }));
    if (product) return [{ id: at, label: product.label, logo: product.logo, app: product.href, count: offered.length, cards: offered }];
    if (group === "products") {
      return products.map(({ id, label, logo }) => {
        const all = of(id);
        return { id, label, logo, all: id, count: all.length, cards: all.slice(0, columns === 1 ? 3 : 6) };
      });
    }
    return COMPONENT_GROUPS.filter(({ id }) => id !== "products").map(({ id, label }) => {
      const all = inGroup(id);
      const best = SHOWN[id]!.flatMap((name) => all.filter((card) => card.name === name));
      return { id, label, all: id, count: all.length, cards: [...new Set([...best, ...all])].slice(0, row) };
    });
  }
  const whole = parts().filter((part) => part.cards.length);
  const listed = whole.flatMap((part) => part.cards);
  const what = `${at} ${show} ${asked}`;
  const count = grown.what === what ? grown.count : STEP;
  const shown = new Set(listed.slice(0, count));
  const drawn = whole.map((part) => ({ ...part, cards: part.cards.filter((card) => shown.has(card)) })).filter((part) => part.cards.length);
  /* With no group picked, each product is one card. */
  const tiles = asked || group ? [] : products.map((one) => ({ ...one, count: of(one.id).length })).filter((one) => one.count);
  const total = asked ? listed.length : offered.length;

  const pick = (id: string) => (setAt(id === "all" ? "" : id), undefined);
  const clear = () => (setQuery(""), setAt(""), setShow("all"));
  const seeAll = (id: string, label: string) => (
    <Link href={`#${id}`} onClick={goTo} prefetch={false} className={HEADING_LINK}>
      See all<span className="sr-only"> of {label}</span>
    </Link>
  );
  const choices = group === "plain-ui" ? categories.map(({ id, label }) => ({ id, label, count: of(id).length })) : group === "products" ? products.map(({ id, short, logo }) => ({ id, label: short, logo, count: of(id).length })) : undefined;
  const narrow = choices && { label: group === "products" ? "Product" : "Category", picked: at, choices: [{ id: group, label: group === "products" ? "All products" : "All categories" }, ...choices.filter(({ id, count }) => id === at || count)], onPick: pick };
  return (
    <div ref={bar} className="[overflow-anchor:none]">
      <CollectionBar
        groups={{ label: "Kind of component", picked: group || "all", choices: [{ id: "all", label: "All", count: open.length }, ...COMPONENT_GROUPS.map(({ id, label }) => ({ id, label, count: inGroup(id).length }))], onPick: pick }}
        category={narrow}
        onPhone={narrow && [{ ...narrow, usual: group }]}
        search={{ value: query, label: "Search components", onChange: setQuery }}
        filters={[{ label: "Access", picked: show, usual: "all", choices: ACCESS, onPick: (id) => setShow(id as Access) }]}
      />
      <div ref={box} className={cn(GUTTER, "@container pt-4")}>
        <p role="status" className="sr-only">
          {total} {total === 1 ? "component" : "components"}
        </p>
        <ItemCards kind="component" items={listed.map((card) => ({ name: nameOf(card), title: card.title, pro: card.pro, own: hasOwnCard(card.name), size: card.pictures?.light, of: groupOf(card) === "products" ? ("component" as const) : undefined }))} onReach={(name) => setGrown({ what, count: upTo(listed.findIndex((card) => nameOf(card) === name), STEP) })}>
          {drawn.map((part, n) => (
            <section key={part.id} aria-labelledby={part.label ? `group-${part.id}` : undefined} aria-label={part.label ? undefined : "Animated"} className={cn(n > 0 && "mt-12")}>
              {part.label && (
                <ListHeading id={`group-${part.id}`} title={part.label} count={part.count} logo={part.logo}>
                  {part.all && part.count > part.cards.length && seeAll(part.all, part.label)}
                  {part.app && (
                    <Link href={part.app} className={HEADING_LINK}>
                      See the app
                    </Link>
                  )}
                </ListHeading>
              )}
              <ul role="list" className={GRID}>
                {part.cards.map((card, at) => {
                  const kind = groupOf(card);
                  const from = kind === "products" ? products.find(({ id }) => id === card.group) : undefined;
                  const tall = kind === "animated";
                  return (
                    <li key={card.href} data-item={nameOf(card)} className="group relative min-w-0">
                      {card.pictures ? <ProPreview name={card.name} title={card.title} pictures={card.pictures} tall={tall} /> : <ComponentPreview name={card.name} now={n === 0 && at < 3} tall={tall} />}
                      <CardName href={card.href} title={card.title} pro={card.pro} logo={from?.logo} meta={asked ? from?.short : undefined}>
                        {/* Parts of two products can have the same name. */}
                        {from && <span className="sr-only"> of the {from.label}</span>}
                      </CardName>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </ItemCards>
        {tiles.length > 0 && (
          <section aria-labelledby="group-products" className={cn(drawn.length > 0 && "mt-12")}>
            <ListHeading id="group-products" title={COMPONENT_GROUPS[2].label} count={inGroup("products").length}>
              {seeAll("products", COMPONENT_GROUPS[2].label)}
            </ListHeading>
            <ul role="list" className={GALLERY}>
              {tiles.map(({ id, short, logo, pro, sample, count }) => (
                <li key={id} className="group relative min-w-0">
                  <ProductSample sample={sample} />
                  <Link href={`#${id}`} onClick={goTo} prefetch={false} className="mt-3 flex items-center gap-2 text-[14px] outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:focus-outline">
                    <LogoTile logo={logo} className="size-6" />
                    <span className="min-w-0">{short}</span>
                    {pro && <ProBadge small />}
                    <span className="ms-auto text-ink-2 tabular-nums max-sm:hidden">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!listed.length && !tiles.length && (
          <ListNote>
            {!asked && group === "plain-ui" ? "All of Plain UI is free." : "No component fits. Try another word, or clear the filters."}
            <Button size="sm" variant="secondary" onClick={clear}>
              Show all
            </Button>
          </ListNote>
        )}
        {listed.length > STEP && (
          <MoreOnScroll
            key={what}
            shown={shown.size}
            total={listed.length}
            ready
            onWant={() => {}}
            onMore={() => setGrown({ what, count: count + STEP })}
            grid={GRID}
            skeletons={Array.from({ length: 3 }, (_, at) => (
              <li key={at}>
                <Skeleton className={PREVIEW} />
                <Skeleton className="mt-3 h-[21px] w-1/3" />
              </li>
            ))}
            className="mt-9"
          />
        )}
      </div>
    </div>
  );
}

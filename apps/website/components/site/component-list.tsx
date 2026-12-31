"use client";

import { useDeferredValue, useEffect, useEffectEvent, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { sayAddress } from "@/lib/address";
import { rankIcons } from "@/lib/icon-search";
import type { Pictures } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { GUTTER } from "./frame";
import { ACCESS, CollectionBar, type Access } from "./collection-bar";
import { CURATED, ComponentPreview, PREVIEW, ProPreview } from "./component-preview";
import { ItemCards } from "./item/item-cards";
import { CardName } from "./library-card";
import { ListNote } from "./list-note";
import { MoreOnScroll, upTo } from "./more-on-scroll";
import { ProBadge } from "./pro-badge";
import { useKeptPlace } from "./keep-place";

export type ComponentCard = { name: string; title: string; words: string; href: string; group: string; /** It comes with Pro. */ pro?: boolean; /** For one of Pro or of a product, which runs in the live demos. */ pictures?: Pictures };
type Group = { id: string; label: string; pro: boolean };

/* As many in a row as the panel has room for, so it follows the sidebar. */
const GRID = "grid grid-cols-1 gap-x-5 gap-y-7 @lg:grid-cols-2 @4xl:grid-cols-3 sm:gap-y-9";
const STEP = 24;
const TYPES = [
  { id: "all", label: "All types" },
  { id: "basic", label: "Basic" },
  { id: "animated", label: "Animated" },
] as const;

/* What it is called where it opens (item/item-cards.tsx). A part of a product has its product in it. */
const nameOf = ({ href }: ComponentCard) => href.replace(/^\/\w+\//, "");

type Type = (typeof TYPES)[number]["id"];

/* What the list shows. It is kept outside the page, so that going back to it finds the same place. */
let kept = { group: "all", type: "all" as Type, show: "all" as Access, query: "", grown: { what: "", count: STEP } };

/** Every component, free and Pro. A category, the type, the access and a search narrow them, each on its own, in a row that stays. */
export function ComponentList({ cards, groups }: { cards: ComponentCard[]; groups: Group[] }) {
  const [group, setGroup] = useState(kept.group);
  const [type, setType] = useState(kept.type);
  const [show, setShow] = useState(kept.show);
  const [query, setQuery] = useState(kept.query);
  const [grown, setGrown] = useState(kept.grown);
  useEffect(() => {
    kept = { group, type, show, query, grown };
  }, [group, type, show, query, grown]);
  useKeptPlace(grown, setGrown);
  /* "animated" is a type, so it is not a category too. */
  const categories = groups.filter(({ id }) => id !== "animated");
  /*
   * All it knows is in the address, as /components?type=basic&show=free#forms, so a link and Back bring the same list.
   * Without a category the type is the part after #, as /components#animated. While a component is open over the
   * list, the address is the one of that.
   */
  const here = usePathname() === "/components";
  const read = useEffectEvent(() => {
    const id = window.location.hash.slice(1);
    const asks = new URLSearchParams(window.location.search);
    setGroup(categories.some((one) => one.id === id) ? id : "all");
    setType(TYPES.find((one) => one.id === (asks.get("type") ?? id))?.id ?? "all");
    setShow(ACCESS.find((one) => one.id === asks.get("show"))?.id ?? "all");
    setQuery(asks.get("q") ?? "");
  });
  useEffect(() => {
    if (!here) return;
    const again = () => read();
    const soon = requestAnimationFrame(again);
    window.addEventListener("hashchange", again);
    return () => {
      cancelAnimationFrame(soon);
      window.removeEventListener("hashchange", again);
    };
  }, [here]);
  const write = useEffectEvent(() => {
    if (window.location.pathname !== "/components") return;
    const asks = new URLSearchParams(window.location.search);
    const kind = type === "all" ? "" : type;
    for (const [key, value] of [["q", query.trim()], ["type", group === "all" ? "" : kind], ["show", show === "all" ? "" : show]]) {
      if (value) asks.set(key, value);
      else asks.delete(key);
    }
    const hash = group === "all" ? kind : group;
    const url = `/components${asks.size ? `?${asks}` : ""}${hash && `#${hash}`}`;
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
    const soon = setTimeout(() => write(), 200);
    const press = () => write();
    window.addEventListener("click", press, true);
    return () => {
      clearTimeout(soon);
      window.removeEventListener("click", press, true);
    };
  }, [group, type, show, query]);

  const asked = useDeferredValue(query.trim());
  const narrowed = cards.filter((card) => (show === "all" || !!card.pro === (show === "pro")) && (type === "all" || (card.group === "animated") === (type === "animated")));
  const offered = narrowed.filter((card) => group === "all" || card.group === group);
  const listed = asked ? rankIcons(offered, asked) : offered;
  const what = `${group} ${type} ${show} ${asked}`;
  const count = grown.what === what ? grown.count : STEP;
  const shown = listed.slice(0, count);
  /* Without a search each group has its name over it. */
  const parts = asked ? [{ id: "found", label: listed.length === 1 ? "1 match" : `${listed.length} matches`, pro: false, cards: shown }] : groups.map((one) => ({ ...one, cards: shown.filter((card) => card.group === one.id) })).filter((one) => one.cards.length);

  const clear = () => (setQuery(""), setGroup("all"), setType("all"), setShow("all"));
  return (
    <div className="[overflow-anchor:none]">
      <CollectionBar
        category={{ label: "Category", picked: group, choices: [{ id: "all", label: "All categories" }, ...categories.filter(({ id }) => id === group || narrowed.some((card) => card.group === id))], onPick: setGroup }}
        search={{ value: query, label: "Search components", onChange: setQuery }}
        filters={[
          { label: "Type", picked: type, usual: "all", choices: TYPES, onPick: (id) => setType(id as Type) },
          { label: "Access", picked: show, usual: "all", choices: ACCESS, onPick: (id) => setShow(id as Access) },
        ]}
      />
      <div className={cn(GUTTER, "@container pt-4")}>
        <p role="status" className="sr-only">
          {listed.length} {listed.length === 1 ? "component" : "components"}
        </p>
        <ItemCards kind="component" items={listed.map((card) => ({ name: nameOf(card), title: card.title, pro: card.pro, own: card.name in CURATED, size: card.pictures?.light, of: card.href.startsWith("/products/") ? ("component" as const) : undefined }))} onReach={(name) => setGrown({ what, count: upTo(listed.findIndex((card) => nameOf(card) === name), STEP) })}>
          {parts.map((part, n) => (
            <section key={part.id} aria-labelledby={`group-${part.id}`} className={cn(n > 0 && "mt-12")}>
              <h2 id={`group-${part.id}`} className={cn("mb-3 flex items-center gap-2 text-[15px] font-medium", /* The type pills say it already. */ part.id === "animated" && "sr-only")}>
                {part.label} {part.pro && <ProBadge small />}
              </h2>
              <ul role="list" className={GRID}>
                {part.cards.map((card, at) => (
                  <li key={card.href} data-item={nameOf(card)} className="group relative min-w-0">
                    {card.pictures ? <ProPreview name={card.name} title={card.title} pictures={card.pictures} tall={part.id === "animated"} /> : <ComponentPreview name={card.name} now={n === 0 && at < 3} tall={part.id === "animated"} />}
                    <CardName href={card.href} title={card.title} pro={card.pro}>
                      {/* A free one of an app can have the name of one of the kit. The heading over it says which app. */}
                      {!card.pro && card.href.startsWith("/products/") && <span className="sr-only"> of the {part.label}</span>}
                    </CardName>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </ItemCards>
        {!listed.length && (
          <ListNote>
            No component fits. Try another word, or clear the filters.
            <Button size="sm" variant="secondary" onClick={clear}>
              Show all
            </Button>
          </ListNote>
        )}
        {listed.length > STEP && (
          <MoreOnScroll
            key={what}
            shown={shown.length}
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

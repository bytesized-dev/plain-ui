"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { ShuffleIcon } from "@/components/icons/shuffle";
import { ACCESS, CollectionBar, type Access } from "@/components/site/collection-bar";
import { PILL } from "@/components/site/filter-row";
import { GALLERY, GUTTER } from "@/components/site/frame";
import { ItemCards, type OwnParts } from "@/components/site/item/item-cards";
import { CardName } from "@/components/site/library-card";
import { ListNote } from "@/components/site/list-note";
import { Button } from "@/components/ui/button";
import { Gradient } from "@/components/ui/gradient";
import { FREE_GRADIENTS, GRADIENTS, GRADIENT_KINDS, drawnAt, proGradientPicture } from "@/lib/gradients";
import { cn } from "@/lib/utils";

import { useClock } from "./editor";
import { warmGradient } from "./pro-address";
import { bringGradientParts } from "./ready";
import { gradientParts } from "./ready-parts";

const OWN: OwnParts = { here: gradientParts, bring: bringGradientParts, near: (one) => one.pro && warmGradient() };

const ALL = { id: "all", label: "All gradients" };
const KINDS: { id: string; label: string }[] = [ALL, ...GRADIENT_KINDS.map((kind) => ({ id: kind, label: kind }))];
/** Links from before the kinds have the name of a surface. */
const kindIn = (asked: string | null) => KINDS.find(({ id }) => id === asked)?.id ?? GRADIENTS.find(({ surface }) => surface === asked)?.kind ?? ALL.id;
const PICTURE = "aspect-[16/10] w-full rounded-xl sm:rounded-card";

/** A free one is the real thing, and moves while someone points at it. One of Pro is a picture. */
function Card({ name, title, surface, pro }: (typeof GRADIENTS)[number]) {
  const [over, setOver] = useState(false);
  const free = FREE_GRADIENTS.find((one) => one.name === name);
  const clock = useClock(name);
  return (
    <li data-item={name} className="relative min-w-0" onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)} onPointerLeave={() => setOver(false)} /* What it opens into goes on from here. */ onClick={() => setOver(false)}>
      <div data-item-box data-item-thing className="rounded-xl sm:rounded-card">
        {free ? <Gradient {...free.look} drawnAt={drawnAt(free.look.surface)} clock={clock} speed={over ? 1 : 0} className={PICTURE} /> : <img src={proGradientPicture(name)} width={720} height={450} alt="" loading="lazy" decoding="async" className={cn(PICTURE, "object-cover")} />}
      </div>
      <CardName href={`/gradients/${name}`} title={title} pro={pro} meta={surface} />
    </li>
  );
}

/** Follows ?kind= and ?show= in the address, so a link and the Back button bring the same list. */
function FromAddress({ onRead }: { onRead: (kind: string | null, show: string | null) => void }) {
  const params = useSearchParams();
  const kind = params.get("kind") ?? params.get("surface");
  const show = params.get("show");
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `onRead` is new each time, and only the address matters
  useEffect(() => onRead(kind, show), [kind, show]);
  return null;
}

/** Every gradient as a card that opens in place, under the row that narrows them. */
export function GradientList() {
  const [{ kind, show }, setAsked] = useState<{ kind: string; show: Access }>({ kind: ALL.id, show: "all" });
  const list = useRef<HTMLDivElement>(null);
  const shown = GRADIENTS.filter((one) => (show === "all" || one.pro === (show === "pro")) && (kind === ALL.id || one.kind === kind));
  /* A kind with nothing in it can't be picked. */
  const kinds = KINDS.filter(({ id }) => id === ALL.id || id === kind || GRADIENTS.some((one) => one.kind === id && (show === "all" || one.pro === (show === "pro"))));

  function pick(change: Partial<{ kind: string; show: Access }>) {
    const next = { kind, show, ...change };
    setAsked(next);
    const url = new URL(window.location.href);
    url.searchParams.delete("surface");
    for (const [key, value] of [["kind", next.kind !== ALL.id && next.kind], ["show", next.show !== "all" && next.show]] as const) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    /* Not a step for the Back button. */
    window.history.replaceState(null, "", url);
  }

  /* A press on the card itself, so it opens as any other. */
  function surprise() {
    const cards = [...list.current!.querySelectorAll<HTMLElement>("[data-item]")].filter((card) => FREE_GRADIENTS.some(({ name }) => name === card.dataset.item));
    cards[Math.floor(Math.random() * cards.length)]?.querySelector<HTMLElement>("[data-item-link]")?.click();
  }

  return (
    <div ref={list} className="[overflow-anchor:none]">
      <Suspense>
        <FromAddress onRead={(kind, show) => setAsked({ kind: kindIn(kind), show: ACCESS.find(({ id }) => id === show)?.id ?? "all" })} />
      </Suspense>
      <CollectionBar
        category={{ label: "Kind", picked: kind, choices: kinds, onPick: (kind) => pick({ kind }) }}
        filters={[{ label: "Access", picked: show, usual: "all", choices: ACCESS, onPick: (show) => pick({ show: show as Access }) }]}
        end={
          <button type="button" aria-label="Surprise me" disabled={!shown.some(({ pro }) => !pro)} onClick={surprise} className={cn(PILL, "min-w-9 justify-center gap-1.5 text-ink hover:bg-fill max-sm:px-0")}>
            <ShuffleIcon className="size-4" />
            <span className="max-sm:hidden">Surprise me</span>
          </button>
        }
      />
      <div className={cn(GUTTER, "@container pt-4")}>
        <p role="status" className="sr-only">
          {shown.length} gradients
        </p>
        <ItemCards kind="gradient" own={OWN} items={shown.map(({ name, title, pro }) => ({ name, title, pro }))}>
          <ul role="list" className={GALLERY}>
            {shown.map((one) => (
              <Card key={one.name} {...one} />
            ))}
          </ul>
        </ItemCards>
        {!shown.length && (
          <ListNote>
            No gradient fits both filters.
            <Button size="sm" variant="secondary" onClick={() => pick({ kind: ALL.id, show: "all" })}>
              Show all
            </Button>
          </ListNote>
        )}
      </div>
    </div>
  );
}

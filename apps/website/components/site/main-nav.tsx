"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import type { Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { useOnDemand } from "./on-demand";

export type NavPage = { href: string; label: string; /** The page you are on. */ on: boolean };
export type LibraryPage = { href: string; label: string; count: number; /** A small drawing of what it is. */ art: React.ReactNode; /** What shows beside the list while it is pointed at (library-preview.tsx). */ pictures?: Picture[]; skills?: { id: string; title: string }[]; /** For what is all Pro. */ badge?: React.ReactNode };

/** What the bar is made of. The controls beside it are made of the same. */
export const BAR = "border border-line bg-surface shadow-[inset_0_1px_0_color-mix(in_oklab,var(--ink)_7%,transparent)]";

export const LINK = "relative z-10 flex h-9 items-center rounded-pill px-3.5 text-[14px] text-ink-2 transition-colors duration-(--motion-base) hover:text-ink focus-ring";
const LIBRARY = "library";
/* The looks beside the list come with the first hover, so no page loads them for nothing. */
const loadPreview = () => import("./library-preview").then((m) => m.LibraryPreview);

type Point = { x: number; y: number };
/* How far back the mouse is looked at for where it is going, in px, and how long it may rest on a row on its way, in ms. */
const TRAIL = 8;
const REST = 100;
/** The mouse is on its way to what is on the right: the line it draws ends on the left edge of that. */
const heading = (from: Point, to: Point, { left, top, bottom }: DOMRect) => {
  if (to.x <= from.x) return false;
  const y = from.y + ((to.y - from.y) / (to.x - from.x)) * (left - from.x);
  return y >= top && y <= bottom;
};

/**
 * The links in the middle of the bar, in a pill. Library opens the pill itself: it grows into the menu as one shape, while
 * the links stay where they are. The menu fits between the logo and the buttons, so those two stay outside it.
 * On the left is what there is, and on the right a look at the one pointed at last. That one stays until the menu opens again,
 * and the rows on the way from it to its look are not picked. It is a plain list of links right after its
 * button, so Tab walks into it. Pointing at Library with a mouse opens it too, and leaving closes that again. The page behind it gets dark.
 */
export function MainNav({ path, library, pages }: { path: string; library: (LibraryPage & NavPage)[]; pages: NavPage[] }) {
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const trail = useRef<Point[]>([]);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  /* "over" closes when the mouse leaves. "press" stays until it is closed. */
  const [open, setOpen] = useState<false | "over" | "press">(false);
  const [tile, setTile] = useState<number | null>(null);
  /* The mouse or the focus is on the list now, and not on the look beside it. */
  const [over, setOver] = useState(false);
  /* Each opening starts at the top again. It is not done on the way out, where it would still be seen. */
  const [was, setWas] = useState(false);
  if (was !== Boolean(open)) {
    setWas(Boolean(open));
    if (open) setTile(null);
  }
  /* Another page closes it, however someone got there. */
  const [last, setLast] = useState(path);
  if (last !== path) {
    setLast(path);
    setOpen(false);
  }

  const here = library.some((p) => p.on) ? LIBRARY : pages.find((p) => p.on)?.href;
  const look = (key: string) => cn(LINK, key === here && "text-ink");
  const lit = tile ?? library.findIndex((p) => p.on);
  const [Preview, want] = useOnDemand(loadPreview);
  const shown = Math.max(0, lit);

  const soon = (next: typeof open, wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), wait);
  };
  /* Next keeps a page that was left, with its bar, for the way back. It has to come back closed. */
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(rest.current);
      setOpen(false);
      setTile(null);
      setOver(false);
    },
    [],
  );

  /* A drawing moves for as long as its tile is pointed at. After that it ends its round, so it never stops halfway. */
  useEffect(() => {
    if (!over || tile === null) return;
    const at = list.current?.querySelectorAll<HTMLElement>("[data-tile]")[tile];
    if (at) at.dataset.play = "";
  }, [tile, over]);

  /* A row is picked right away, but not while the mouse only crosses it on its way to the look beside the list. */
  const point = (e: React.PointerEvent) => {
    const to = { x: e.clientX, y: e.clientY };
    const past = trail.current;
    past.push(to);
    while (past.length > 2 && Math.hypot(to.x - past[1].x, to.y - past[1].y) > TRAIL) past.shift();
    const row = (e.target as Element).closest<HTMLElement>("[data-tile]");
    clearTimeout(rest.current);
    if (!row) return;
    const n = Number(row.dataset.tile);
    const pick = () => {
      setTile(n);
      setOver(true);
    };
    if (n !== tile && over && side.current && heading(past[0], to, side.current.getBoundingClientRect())) rest.current = setTimeout(pick, REST);
    else pick();
  };

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onPress = (e: PointerEvent) => !nav.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      if (nav.current?.contains(document.activeElement)) button.current?.focus();
    };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("keydown", onKey);
    /* A press in a preview never reaches this page. It only takes the focus from the window. */
    window.addEventListener("blur", close);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", close);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <nav
      ref={nav}
      aria-label="Main"
      className="relative isolate hidden h-11 items-center gap-0.5 px-1 [--wide:min(564px,100vw-300px)] [--side:calc(50%-var(--wide)/2)] lg:flex"
      style={{ "--rows": library.length } as React.CSSProperties}
      onPointerEnter={() => {
        want();
        if (open) clearTimeout(timer.current);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        if (open === "over") soon(false, 180);
      }}
      onFocus={want}
      onBlur={(e) => {
        /* Nothing takes the focus when the empty part of the panel is pressed, and then it stays open. */
        const to = e.relatedTarget as HTMLElement | null;
        if (to && !to.closest("[data-panel]") && to !== button.current) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        data-link={LIBRARY}
        aria-current={here === LIBRARY || undefined}
        aria-expanded={Boolean(open)}
        aria-controls={id}
        onPointerEnter={(e) => e.pointerType === "mouse" && !open && soon("over", 50)}
        onPointerLeave={() => !open && clearTimeout(timer.current)}
        onClick={(e) => {
          /* Safari does not focus a button that is pressed. */
          e.currentTarget.focus();
          clearTimeout(timer.current);
          /* A press on what the mouse has just opened keeps it open. */
          setOpen(open === "press" ? false : "press");
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown") return;
          e.preventDefault();
          setOpen("press");
          /* A closed panel can't take the focus, so wait until it shows. */
          requestAnimationFrame(() => nav.current?.querySelector<HTMLElement>("[data-panel] a")?.focus());
        }}
        className={cn(look(LIBRARY), "gap-1 pe-2.5", open && "text-ink")}
      >
        Library
        <ChevronDownIcon play="none" aria-hidden className={cn("size-3.5 text-ink-3 transition-transform duration-(--motion-slow) ease-plain motion-reduce:transition-none", open && "-rotate-180")} />
      </button>

      <span aria-hidden className={cn("pointer-events-none fixed inset-x-0 top-0 -z-1 h-dvh bg-page/70 transition-opacity duration-(--motion-slow)", !open && "opacity-0")} />
      {/* The pill and the menu are this one shape. Only it changes size: what is in it is placed from the middle, which never moves, so no letter does either. It clips and does not hide: a small one that hides can still be scrolled, and a link that gets the focus then shifts the others. */}
      <div
        data-panel
        className={cn(
          BAR,
          "ld-menu absolute z-0 overflow-clip transition-[inset,border-radius,box-shadow] motion-reduce:transition-none",
          open ? "top-0 right-(--side) bottom-[calc(var(--rows)*-40px-16px)] left-(--side) rounded-3xl shadow-pop duration-[400ms] ease-(--motion-out)" : "inset-0 rounded-3xl duration-(--motion-slow) ease-plain",
        )}
      >
        <div
          className={cn(
            "absolute top-13 left-1/2 grid w-[calc(var(--wide)-18px)] -translate-x-1/2 grid-cols-[minmax(0,1fr)_320px] gap-2 ease-plain motion-reduce:transition-none",
            /* Visibility waits only on the way out, or the keyboard could not go in while it opens. */
            open ? "transition-opacity delay-70 duration-(--motion-slow)" : "invisible opacity-0 transition-[opacity,visibility] duration-(--motion-fast)",
          )}
        >
          <ul
            ref={list}
            id={id}
            aria-label="Library"
            onPointerMove={point}
            onPointerLeave={() => {
              clearTimeout(rest.current);
              trail.current = [];
              setOver(false);
            }}
            onAnimationIteration={(e) => {
              const at = (e.target as Element).closest<HTMLElement>("[data-tile]");
              if (at && (!over || at.dataset.tile !== String(tile))) delete at.dataset.play;
            }}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              const links = [...e.currentTarget.querySelectorAll("a")];
              links[(links.indexOf(document.activeElement as HTMLAnchorElement) + step + links.length) % links.length].focus();
            }}
            className="relative grid content-start"
          >
            {lit >= 0 && (
              <li aria-hidden className="absolute inset-x-0 top-0 h-10 rounded-xl bg-ink/6 transition-[translate] duration-(--motion-base) ease-plain motion-reduce:transition-none starting:opacity-0" style={{ translate: `0 ${lit * 40}px` }} />
            )}
            {library.map((p, n) => (
              <li key={p.href} data-tile={n}>
                <Link
                  href={p.href}
                  aria-current={p.on ? "page" : undefined}
                  onFocus={() => {
                    setTile(n);
                    setOver(true);
                  }}
                  onBlur={() => setOver(false)}
                  onClick={(e) => {
                    setOpen(false);
                    /* Not back to the button: there the arrow that scrolls the new page would open the panel again. */
                    e.currentTarget.blur();
                  }}
                  className="relative flex h-10 items-center gap-3 rounded-xl pr-3.5 pl-2 text-[14px] focus-ring-inset"
                >
                  {p.art}
                  <span className="flex min-w-0 flex-1 items-center gap-2 font-medium text-ink">
                    {p.label} {p.badge}
                  </span>{" "}
                  <span className="text-[13px] text-ink-2 tabular-nums">{p.count.toLocaleString("en-US")}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div ref={side} aria-hidden className="relative overflow-hidden rounded-xl bg-canvas">
            {Preview &&
              library.map((p, n) => (
                <div key={p.href} className={cn("absolute inset-2 transition-opacity duration-(--motion-slow) ease-plain motion-reduce:transition-none", n !== shown && "opacity-0")}>
                  <Preview of={p.href} pictures={p.pictures} skills={p.skills} on={Boolean(open) && n === shown} />
                </div>
              ))}
            {/* The look opens the same page as its row. The row is the link for the keyboard and a screen reader. */}
            <Link
              href={library[shown].href}
              tabIndex={-1}
              onClick={(e) => {
                setOpen(false);
                e.currentTarget.blur();
              }}
              className="absolute inset-0 rounded-[inherit]"
            />
          </div>
        </div>
      </div>

      {pages.map((p) => (
        <Link key={p.href} href={p.href} data-link={p.href} aria-current={p.on ? "page" : undefined} className={look(p.href)}>
          {p.label}
        </Link>
      ))}
    </nav>
  );
}

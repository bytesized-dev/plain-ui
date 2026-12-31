"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { SearchIcon } from "@/components/icons/search";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { readListQuery } from "@/lib/list-query";
import { cn } from "@/lib/utils";

import { BAR } from "./main-nav";
import { ModKey } from "./mod-key";
import { useCallOff, useOnDemand } from "./on-demand";
import { SEARCH_LOOK_IN_BAR } from "./search-look";
import type { ScopeId, SearchScope } from "./search-scopes";

/** Opens the search from somewhere else, with the words already typed there. */
export const OPEN_SEARCH = "plain:open-search";

/** Where the button is on the window, how far into it the middle of its icon is, and the colours it has just then, because a pointer may be on it. */
export type Place = { left: number; top: number; width: number; height: number; icon: number; fill: string; edge: string; ink: string };

/* A button that is pressed is a little smaller around its middle, and the window has to start from its real size. */
function placeOf(button: HTMLButtonElement | null): Place | undefined {
  const box = button?.getBoundingClientRect();
  if (!button || !box || box.width <= 0 || box.top < 0) return;
  const { width: wide, height: tall, backgroundColor: fill, borderTopColor: edge, color: ink } = getComputedStyle(button);
  const [width, height] = [parseFloat(wide), parseFloat(tall)];
  const icon = button.querySelector("svg")?.getBoundingClientRect();
  /* The browser draws a button on whole pixels of the screen. What moves is drawn between them, and would jump the rest of the way at the end. */
  const whole = (at: number) => Math.round(at * window.devicePixelRatio) / window.devicePixelRatio;
  return {
    left: whole(box.left + (box.width - width) / 2),
    top: whole(box.top + (box.height - height) / 2),
    width,
    height,
    icon: icon ? ((icon.left + icon.width / 2 - box.left) * width) / box.width : width / 2,
    fill,
    edge,
    ink,
  };
}

/* A phone brings its keyboard only while it handles a press, and the field of the window comes later. This one has the focus until then. Smaller letters would make the phone zoom in. */
function holdKeys(type: (letters: string) => void) {
  if (!matchMedia("(pointer: coarse)").matches) return;
  const held = document.createElement("input");
  held.className = "sr-only held text-[16px]";
  held.onblur = () => held.remove();
  /* Some phones write without a key that can be heard. */
  held.oninput = (e) => type((e as InputEvent).data ?? "");
  document.body.append(held);
  held.focus({ preventScroll: true });
}

/* The dialog, and the list with it, come with the first search and not with every page. */
const loadDialog = () => import("./search-dialog").then((m) => m.SearchDialog);

/* The scopes themselves come with the dialog. */
const NAMES: Record<ScopeId, string> = { all: "Search", docs: "Search docs" };

/**
 * The search. ⌘K or Ctrl K opens it from any page. `scope` is what it looks in, by name or one of a page's own.
 * `field` makes it look like a field on a wide window, or with "full" on every window but a phone, which has no room for one.
 */
export function Search({ scope = "all", field = false, className }: { scope?: ScopeId | SearchScope; field?: boolean | "full"; className?: string }) {
  const name = typeof scope === "string" ? NAMES[scope] : scope.label;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  /** Enter was pressed before the dialog could hear it. */
  const [entered, setEntered] = useState(false);
  const change = useCallback((next: React.SetStateAction<string>) => {
    setEntered(false);
    setQuery(next);
  }, []);
  const button = useRef<HTMLButtonElement>(null);
  /* Where the button is, for the window to grow out of. One that nobody sees has no place, and the window then only rises. */
  const [from, setFrom] = useState<Place>();
  const turn = useCallback((next: boolean) => {
    setFrom(placeOf(button.current));
    setOpen(next);
    /* Called off before the window came. */
    if (!next && document.activeElement?.matches(".held")) button.current?.focus({ preventScroll: true });
  }, []);
  const close = useCallback(() => turn(false), [turn]);
  const [Dialog, want] = useOnDemand(loadDialog, close);

  /* A list page that is filtered already opens it with its words. */
  const show = useCallback(
    (words?: string) => {
      want();
      change(words ?? readListQuery());
      turn(true);
    },
    [want, turn, change],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      if (open) close();
      else show();
    };
    const onOpen = (e: Event) => show((e as CustomEvent<string>).detail);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH, onOpen);
    };
  }, [open, show, close]);

  useCallOff(open && !Dialog, close);
  /* The dialog can come after the first letters, and its field gets the keys a moment after that. Until then they are kept here, not lost on the page. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement?.closest("[data-search]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (e.key === "Escape") close();
      else if (e.key === "Backspace") change((q) => q.slice(0, -1));
      else if (e.key.length === 1) change((q) => q + e.key);
      else if (e.key === "Enter") setEntered((was) => was || !e.repeat);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, close, change]);

  /* A field looks like the search above a list. */
  const look = cn(BAR, field && SEARCH_LOOK_IN_BAR[field === "full" ? "full" : "wide"], field === true && "lg:w-56 lg:justify-start lg:gap-2.5 lg:ps-3 lg:pe-2 xl:w-96", field === "full" && "sm:w-auto sm:min-w-0 sm:flex-1 sm:justify-start sm:gap-2.5 sm:ps-3 sm:pe-2 lg:max-w-md");
  const inside = (
    <>
      <SearchIcon />
      {field && (
        <>
          <span aria-hidden={field === "full" ? undefined : true} className={cn("flex-1 truncate text-start font-normal text-ink-2", field === "full" ? "max-sm:sr-only" : "hidden lg:block")}>
            {name}
          </span>
          <Kbd aria-hidden="true" className="hidden gap-0.5 border border-line bg-transparent lg:inline-flex">
            <ModKey />K
          </Kbd>
        </>
      )}
    </>
  );

  return (
    <>
      {/* It is the window while that is open (data-away), and is back when the window has landed on it (app/search.css). A field on every window is named by the words in it. */}
      <Button ref={button} variant="ghost" size="icon" aria-label={field === "full" ? undefined : name} data-away={open && Dialog ? "" : undefined} className={cn(look, "search-button", className)} onPointerEnter={want} onFocus={want} onClick={() => (holdKeys((letters) => change((q) => q + letters)), show())}>
        {inside}
      </Button>

      {Dialog && (
        <Dialog
          scope={scope}
          open={open}
          from={from}
          /* What the window looks like where it starts and ends: this button. */
          face={
            <Button asChild variant="ghost" size="icon" className={cn(look, "size-full! max-w-none!")}>
              <span>{inside}</span>
            </Button>
          }
          onOpenChange={turn}
          query={query}
          onQueryChange={change}
          entered={entered}
        />
      )}
    </>
  );
}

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
  const [from, setFrom] = useState<DOMRect>();
  const turn = useCallback((next: boolean) => {
    const box = button.current?.getBoundingClientRect();
    setFrom(box && box.width > 0 && box.top >= 0 ? box : undefined);
    setOpen(next);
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

  return (
    <>
      <Button ref={button} variant="ghost" size="icon" /* A field on every window is named by the words in it. */ aria-label={field === "full" ? undefined : name} className={cn(BAR, /* A field looks like the search above a list. */ field && SEARCH_LOOK_IN_BAR[field === "full" ? "full" : "wide"], /* It is the window while that is open, and comes back as the window lands on it. */ open && Dialog ? "sm:opacity-0" : "sm:transition-opacity sm:delay-[240ms] sm:duration-80 sm:motion-reduce:transition-none", field === true && "lg:w-56 lg:justify-start lg:gap-2.5 lg:ps-3 lg:pe-2 xl:w-96", field === "full" && "sm:w-auto sm:min-w-0 sm:flex-1 sm:justify-start sm:gap-2.5 sm:ps-3 sm:pe-2 lg:max-w-md", className)} onPointerEnter={want} onFocus={want} onClick={() => show()}>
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
      </Button>

      {Dialog && <Dialog scope={scope} open={open} from={from} onOpenChange={turn} query={query} onQueryChange={change} entered={entered} />}
    </>
  );
}

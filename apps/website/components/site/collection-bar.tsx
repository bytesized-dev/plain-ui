"use client";

import { useRef } from "react";

import { goToField, useSlashKey } from "@/components/docs/slash-key";
import { SearchField } from "@/components/ui/search-field";
import { cn } from "@/lib/utils";

import { FilterButton, type FilterGroup } from "./filter-button";
import { FilterMenu } from "./filter-menu";
import { FilterRow } from "./filter-row";
import { SEARCH_LOOK } from "./search-look";

/* A press shows no focus outline (lib/keys.ts), so the line gets brighter while someone types. The words and the glass are as gray as the arrows beside it, and the key is the size of the one
   in the bar. On a phone what is typed stays at 16px, or a press on the field would zoom the page, and sits 1px higher to line up. */
const IN_ROW = "has-[input:focus]:border-ink-3 [&>svg]:text-ink-2 [&_input]:placeholder:text-[14px] [&_input]:placeholder:text-ink-2 [&_input]:md:text-[14px] [&_kbd]:border [&_kbd]:border-line [&_kbd]:bg-transparent [&_kbd]:inline-flex [&_kbd]:h-5 [&_kbd]:min-w-5 [&_kbd]:items-center [&_kbd]:justify-center [&_kbd]:text-[11px] max-md:[&_input]:-translate-y-px";

/** Free and Pro, for every list that has both. */
export const ACCESS = [
  { id: "all", label: "All access" },
  { id: "free", label: "Free" },
  { id: "pro", label: "Pro" },
] as const;
export type Access = (typeof ACCESS)[number]["id"];

type Category = { /** What it chooses, for screen readers. */ label: string; choices: React.ComponentProps<typeof FilterMenu<string>>["choices"]; picked: string; onPick?: (id: string) => void };

/**
 * The row of filters of every page of the library, which stays while the list scrolls. The category and the
 * search are on the left, and what else narrows or orders the list is on the right. On a phone those are
 * behind one button. A page passes only what it has. A change starts the list at its top again.
 */
export function CollectionBar({
  groups: pills,
  category,
  search,
  filters = [],
  onPhone = [],
  end,
}: {
  /** The large groups of the list, which show at every size. On a phone they take the place of the category. */
  groups?: { label: string; choices: readonly { id: string; label: string; count?: number }[]; picked: string; onPick: (id: string) => void };
  /** The first choice is all of them. */
  category?: Category;
  search?: { value: string; onChange: (words: string) => void; /** What it looks in, as "Search screens". */ label: string };
  filters?: FilterGroup[];
  /** More for the button of a phone, such as the category where the groups take its place. */
  onPhone?: FilterGroup[];
  end?: React.ReactNode;
}) {
  const mark = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /* Not over a window or a menu that is open. */
  useSlashKey(() => !document.querySelector("[role=dialog], [role=menu]") && goToField(input.current));
  const toTop = () => {
    if (mark.current && mark.current.getBoundingClientRect().top < 0) mark.current.scrollIntoView({ behavior: "instant" });
  };
  const groups = filters.map((filter) => ({ ...filter, onPick: (id: string) => (filter.onPick(id), toTop()) }));
  const more = onPhone.map((filter) => ({ ...filter, onPick: (id: string) => (filter.onPick(id), filter.stays || toTop()) }));
  return (
    <>
      <div ref={mark} className="scroll-mt-[-4rem]" />
      <FilterRow
        stays
        wraps
        pills={pills && { ...pills, onPick: (id) => (pills.onPick(id), toTop()) }}
        before={
          <>
            {category && <FilterMenu label={category.label} choices={category.choices} picked={category.picked} usual={category.choices[0]?.id} onPick={category.onPick && ((id) => (category.onPick!(id), toTop()))} className={cn("max-w-40 sm:max-w-none", pills && "max-sm:hidden")} />}
            {search && (
              <SearchField ref={input} value={search.value} onValueChange={(words) => (search.onChange(words), toTop())} placeholder="Search" aria-label={search.label} aria-keyshortcuts="/" shortcut="/" className={cn(SEARCH_LOOK, IN_ROW, "min-w-0 flex-1 ps-3 sm:ps-3.5 [--control:36px] sm:max-w-64 sm:basis-36 max-lg:[&_kbd]:hidden", pills && "ms-auto")} />
            )}
          </>
        }
        after={groups.map(({ label, choices, picked, usual, onPick }) => <FilterMenu key={label} label={label} align="end" choices={choices} picked={picked} usual={usual} onPick={onPick} />)}
        phone={groups.length > 0 && <FilterButton groups={[...more, ...groups]} />}
        end={end}
      />
    </>
  );
}

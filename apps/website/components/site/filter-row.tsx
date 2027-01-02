"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

import { GUTTER } from "./frame";
import { useKeepInRow } from "./keep-in-row";

type Choice<T extends string> = { id: T; label: string; /** It has an address of its own, so it is a link. */ href?: string; /** How many it has. */ count?: number; className?: string };
type Group<T extends string> = {
  /** What the choices are, for screen readers. */
  label: string;
  choices: readonly Choice<T>[];
  /** Left out, none of them is. */
  picked?: T;
  /** For a link, what a plain press does in place of opening its address. */
  onPick?: (id: T) => void;
  /** The group is only there while something is new, which is until then (lib/new.ts). */
  newUntil?: number;
};

/** The one look of everything in the row, and of tabs anywhere on the site: words in a pill with a line around it. The picked one is filled with ink. */
export const PILL =
  "inline-flex h-9 shrink-0 items-center rounded-pill border border-line px-3 sm:px-3.5 text-[14px] font-medium whitespace-nowrap text-ink-2 transition-[color,background-color,border-color,scale] hover:border-line-strong hover:text-ink active:scale-(--motion-press) focus-ring-inset motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-45 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-page aria-selected:border-ink aria-selected:bg-ink aria-selected:text-page aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-page";

const Amount = ({ count }: { count?: number }) => count !== undefined && <span className="ms-1.5 text-[12.5px] font-normal tabular-nums opacity-75">{count.toLocaleString("en")}</span>;

/** One choice out of a few, as pills in a row. */
export function Choices<T extends string>({ group: { label, choices, picked, onPick, newUntil }, className }: { group: Group<T>; className?: string }) {
  /* On a phone the row can be wider than its room. */
  const row = useKeepInRow<HTMLDivElement>("[aria-pressed=true],[aria-current]", picked ?? "");
  return (
    <div ref={row} role="group" aria-label={label} data-new={newUntil} className={cn("flex max-w-full min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
      {choices.map((choice) =>
        choice.href ? (
          <Link
            key={choice.id}
            href={choice.href}
            aria-current={choice.id === picked ? (onPick ? "true" : "page") : undefined}
            onClick={
              onPick &&
              ((e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onPick(choice.id);
              })
            }
            className={cn(PILL, choice.className)}
          >
            {choice.label}
            <Amount count={choice.count} />
          </Link>
        ) : (
          <button key={choice.id} type="button" aria-pressed={choice.id === picked} onClick={() => onPick?.(choice.id)} className={cn(PILL, choice.className)}>
            {choice.label}
            <Amount count={choice.count} />
          </button>
        ),
      )}
    </div>
  );
}

/* Right under the bar at the top, also while that comes and goes: bar-away.ts sets its room and its time. In the app shell the bar stays, and app-shell.tsx says where it ends. */
const STUCK = "sticky top-(--bar-room,var(--bar-under,4rem)) z-30 bg-page/90 backdrop-blur-md transition-[top] duration-(--bar-time,0s) ease-(--motion-out) motion-reduce:transition-none";

/* On a phone the words fade out where the row goes on. The room at the end keeps the last one clear of that, and the scroll padding the picked one. */
const FADES = "max-sm:pe-5 max-sm:scroll-pe-5 max-sm:[mask-image:linear-gradient(to_left,transparent,black_20px)]";
/* And they leave at the side of the screen, not a bit before it. */
const TO_THE_SIDE = "max-sm:-ms-5 max-sm:max-w-none max-sm:ps-5 max-sm:scroll-ps-5";

/**
 * The row above a list of pictures: what to show on the left, and one more choice on the right. The library
 * home and the pages with every product, screen or block share it. `before` and `after` are for a FilterMenu at
 * either end, which is passed in so that a page without one doesn't load it. With `stays` it runs from side to
 * side and stays in sight while the list scrolls. A phone has room for one line, so there `phone`, a
 * FilterButton with the same choices, takes the place of `also` and `after`.
 */
export function FilterRow<A extends string, B extends string>({
  pills,
  before,
  show,
  also,
  after,
  phone,
  stays = false,
  wraps = false,
  end,
}: {
  /** Choices that have to show at every size: first in the row, and where the row has no room for all, a line of their own. */
  pills?: Group<string>;
  before?: React.ReactNode;
  show?: Group<A>;
  also?: Group<B>;
  after?: React.ReactNode;
  phone: React.ReactNode;
  stays?: boolean;
  /** For a row with much in it: from a tablet up it takes a second line where one has no room, and on a phone `before` has the whole width, and the choices are left to `phone`. */
  wraps?: boolean;
  /** A button that stays at the end on every window. */
  end?: React.ReactNode;
}) {
  return (
    <div data-row-stays={stays ? (pills ? "two" : true) : undefined} /* bar-away.ts can set its room before React gets here. */ suppressHydrationWarning className={cn("flex items-center justify-between", stays ? cn("py-2 sm:gap-6 sm:py-2.5", STUCK, GUTTER) : "sm:flex-wrap sm:gap-x-1 sm:gap-y-3", wraps && "gap-2 sm:flex-wrap sm:gap-2", pills && "flex-wrap")}>
      {pills && <Choices group={pills} className={cn(FADES, TO_THE_SIDE, "max-sm:order-last max-sm:-me-5 max-sm:w-full max-sm:grow")} />}
      {/* With those it goes to the next line as a whole. */}
      <div className={pills ? "flex min-w-full flex-1 items-center gap-2 sm:min-w-96" : "contents"}>
        <div className={cn("flex max-w-full min-w-0 items-center gap-1 sm:gap-2", wraps && "flex-1", wraps && !pills && "sm:flex-wrap")}>
          {before}
          {show && <Choices group={show} className={cn(FADES, !before && TO_THE_SIDE, wraps && "max-sm:hidden")} />}
        </div>
        <div className={cn("flex shrink-0 items-center gap-2", wraps && "sm:ms-auto")}>
          <div className="sm:hidden">{phone}</div>
          <div className="hidden items-center gap-2 sm:flex">
            {also && <Choices group={also} />}
            {after}
          </div>
          {end}
        </div>
      </div>
    </div>
  );
}

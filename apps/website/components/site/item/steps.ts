import type { ListItem } from "@/lib/list-item";

/*
 * What opens over a page has an entry of its own in the history, with this in it. Next then takes it for the page under it at
 * another address. While that page is open that is right. After a reload it would ask for the one page at the address of the
 * other, keep what comes, and show it under the wrong address one step further back. So there the entry is loaded as its own page.
 */
type Step = { /** The load of the site it was made in. */ load: string; /** Each has its own number, because one thing can be opened twice on the way. */ id: number; /** The list that opened it. */ by: string; /** What it is, when that list doesn't have it. */ item?: ListItem };
type Kept = { plainStep?: Step } | null;

const LOAD = typeof window === "undefined" ? "" : Math.random().toString(36).slice(2);
let last = 0;

/** What to write in the history for something that opens, or with `id` for what takes its place. */
export const newStep = (by: string, { item, id = ++last }: { item?: ListItem; id?: number } = {}) => ({ plainStep: { load: LOAD, id, by, item } satisfies Step });

/** The one that someone is at. */
export function stepNow() {
  const step = (window.history.state as Kept)?.plainStep;
  return step?.load === LOAD ? step : undefined;
}

if (typeof window !== "undefined")
  /* Before Next hears of it. */
  window.addEventListener(
    "popstate",
    (e) => {
      const step = (e.state as Kept)?.plainStep;
      if (!step || step.load === LOAD) return;
      e.stopImmediatePropagation();
      window.location.reload();
    },
    true,
  );

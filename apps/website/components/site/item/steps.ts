import type { ListItem } from "@/lib/list-item";

/*
 * What opens over a page has an entry of its own in the history, with this in it. STEPS_SCRIPT (lib/steps-script.ts) loads the
 * page again at one from before a reload.
 */
type Step = { /** The load of the site it was made in, by when that began. */ load: number; /** Each has its own number, because one thing can be opened twice on the way. */ id: number; /** The list that opened it. */ by: string; /** What it is, when that list doesn't have it. */ item?: ListItem };

let last = 0;

/** What to write in the history for something that opens, or with `id` for what takes its place. */
export const newStep = (by: string, { item, id = ++last }: { item?: ListItem; id?: number } = {}) => ({ plainStep: { load: performance.timeOrigin, id, by, item } satisfies Step });

/** The one that someone is at. */
export function stepNow() {
  const step = (window.history.state as { plainStep?: Step } | null)?.plainStep;
  return step?.load === performance.timeOrigin ? step : undefined;
}

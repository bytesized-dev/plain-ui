/*
 * What people do on the site, counted without a cookie and without knowing who they are. docs/MEASURING.md
 * says what is sent and what never is. Without NEXT_PUBLIC_POSTHOG_KEY in the build all of it is off.
 *
 * This file is in pages, so it stays tiny. What sends is in lib/measure.ts, which loads later.
 */
/** The project key. It can only add events and is public in every page that uses it. */
export const MEASURE_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";

/** Everything there is to count. Add a line here, in docs/MEASURING.md and, if it says something new about people, on the privacy page. */
export type Notes = {
  /* `item` is an address without the first slash, as a saved one is: screens/pill-auth-screen. */
  "item opened": { kind: "product" | "flow" | "screen" | "block" | "component" | "icon" | "gradient" | "skill"; item: string; pro: boolean };
  "item saved": { item: string };
  "recommendation opened": { item: string; place: number };
  "prices pressed": { from: "item" | "offer" | "page" | "menu" };
  "install copied": { items: string; pro: boolean; as: "command" | "text" };
  "demo opened": { demo: string };
  "join opened": { to: "buy" | "save" | "join" };
  "signed in": { then: "buy" | "save" | "join" };
  "checkout started": { plan: "once" | "yearly" };
  "pro bought": { plan: "once" | "yearly" | "unknown" };
  "search empty": { words: string };
};

let sender: Promise<typeof import("./measure") | undefined> | undefined;
/** Loads what sends. If that fails, nothing is counted and nobody notices. */
export const measure = () => (sender ??= import("./measure").catch(() => undefined));

/** Counts one thing. It waits for nothing and never throws. */
export function note<Name extends keyof Notes>(name: Name, what: Notes[Name]) {
  if (MEASURE_KEY) void measure().then((ready) => ready?.send(name, what));
}

/** An error that a part of the site caught and showed. */
export function noteError(error: unknown) {
  if (MEASURE_KEY) void measure().then((ready) => ready?.sendError(error, true));
}

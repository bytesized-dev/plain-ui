"use client";

import { useCallback, useEffect, useState } from "react";

import type { Entry } from "@/lib/library";

/* One copy of a file for every search on the page. It is dropped after a failure, so the next try asks again. */
function once<T>(address: string) {
  let loading: Promise<T> | undefined;
  return () =>
    (loading ??= fetch(address)
      .then((answer) => {
        if (!answer.ok) throw new Error(`${address} answered ${answer.status}`);
        return answer.json() as Promise<T>;
      })
      .catch((error) => {
        loading = undefined;
        throw error;
      }));
}

const load = once<Entry[]>("/api/library");
const loadShapes = once<Record<string, string>>("/api/icon-shapes");

/** What the search of the docs looks in: its pages, their headings and the components. */
export const loadDocs = once<Entry[]>("/api/docs-search");

let whole: { of: Entry[]; docs: Entry[] | undefined; list: Entry[] } | undefined;
/** What the search of the whole site looks in: the library, with the pages of the docs as they are in their own search. Without those it still has the rest. */
export async function loadAll() {
  const [of, docs] = await Promise.all([load(), loadDocs().catch(() => undefined)]);
  if (whole?.of !== of || whole.docs !== docs) {
    const pages = docs?.filter((entry) => entry.body) ?? [];
    const known = new Set(pages.map((entry) => entry.href));
    whole = { of, docs, list: [...of.filter((entry) => !known.has(entry.href)), ...pages] };
  }
  return whole.list;
}

/** A list, once `want` was called. */
export function useEntries(from: () => Promise<Entry[]>) {
  const [got, setGot] = useState<{ from: typeof from; entries?: Entry[] }>();
  const want = useCallback(() => {
    from().then(
      (entries) => setGot({ from, entries }),
      () => setGot({ from }),
    );
  }, [from]);
  const mine = got?.from === from ? got : undefined;
  return { entries: mine?.entries, failed: Boolean(mine && !mine.entries), want };
}

/** Everything Plain has, once `want` was called. */
export const useLibrary = () => useEntries(load);

const NONE: Record<string, string> = {};

/** The drawing of every icon by its address, asked for once `ready`. After a failure it is asked for again when `again` changes. */
export function useIconShapes(ready: boolean, again: unknown) {
  const [shapes, setShapes] = useState(NONE);
  useEffect(() => {
    if (ready) loadShapes().then(setShapes, () => {});
  }, [ready, again]);
  return shapes;
}

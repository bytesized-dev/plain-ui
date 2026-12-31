/* The site search reads its list before anyone types, so the first letter is quick. */
import { afterEach, expect, test, vi } from "vitest";

import { find, readAhead } from "@/lib/find";
import { library } from "@/lib/library";

const entries = library();

afterEach(() => void vi.useRealTimers());

/** A copy of the list that counts how many of its entries were read. */
function counted() {
  const read = new Set<number>();
  const list = entries.map((entry, i) => ({ ...entry, get title() { read.add(i); return entry.title; } }));
  return { list, read };
}

test("the list is read in small steps before anyone types, and the first letter reads nothing again", () => {
  vi.useFakeTimers();
  const { list, read } = counted();
  readAhead(list);
  expect(read.size).toBe(0);
  for (let last = 0; read.size < list.length; last = read.size) {
    vi.advanceTimersToNextTimer();
    expect(read.size - last).toBeGreaterThan(0);
    expect(read.size - last).toBeLessThanOrEqual(200);
  }
  vi.runAllTimers();
  read.clear();
  find(list, "d");
  expect(read.size).toBe(0);
});

test("a search in the middle of that has every result, and closing the search stops it", () => {
  vi.useFakeTimers();
  const answer = (list: typeof entries, query: string) => {
    const { hits, ...rest } = find(list, query);
    return { ...rest, hits: hits.map(({ entry, score, view }) => [entry.href, entry.title, score, view?.id]) };
  };
  for (const query of ["d", "date picker", "payment failed", "calnedar", "breadstick", "bell icon"]) {
    const { list } = counted();
    readAhead(list);
    vi.advanceTimersToNextTimer();
    expect(answer(list, query), query).toEqual(answer([...entries], query));
    /* What was planned finds nothing left to do. */
    vi.runAllTimers();
    expect(answer(list, query), query).toEqual(answer([...entries], query));
  }
  const { list, read } = counted();
  const stop = readAhead(list);
  vi.advanceTimersToNextTimer();
  stop();
  vi.runAllTimers();
  expect(read.size).toBe(200);
});

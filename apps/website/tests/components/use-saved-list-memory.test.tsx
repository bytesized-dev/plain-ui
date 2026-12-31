import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import * as remembers from "@/lib/use-saved-list";

/*
 * The hook keeps what a change made of a list. That is only there to be quick,
 * so here the same random run goes through the hook twice: as it is, and once
 * without its memory. What shows, what is sent and what the app hears has to
 * be the same, line by line. Set SEEDS to sweep more.
 */
type Row = { id: string; name: string };
type Hook = typeof remembers;
const SEEDS = Number(process.env.SEEDS) || 60;

function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

async function play(seed: number, { useSavedList, addItem, dropItems, patchItems, restoreItems }: Hook) {
  const next = dice(seed);
  const pick = <T,>(all: T[]) => all[Math.floor(next() * all.length)];
  const log: string[] = [];
  const say = (what: string, value: unknown) => {
    const line = `${what} ${JSON.stringify(value)}`;
    /* How often it renders the same is not what this is about. */
    if (what !== "shows" || line !== log.at(-1)) log.push(line);
  };
  const controlled = next() < 0.4;
  let made = 0;
  let rows: Row[] = ["a", "b", "c", "d", "e"].map((id) => ({ id, name: id }));
  const { result, rerender, unmount } = renderHook(
    (list: { items?: Row[]; defaultItems?: Row[] }) => {
      const saved = useSavedList<Row>({ ...list, onChange: (all) => (say("onChange", all), controlled && (rows = all)) });
      /* Another list, with items that the first one names. */
      const tags = useSavedList<Row>({});
      say("shows", [saved.items, tags.items]);
      return { ...saved, tags };
    },
    { initialProps: controlled ? { items: rows } : { defaultItems: rows } }
  );
  const send = () => rerender(controlled ? { items: rows } : { defaultItems: rows });

  const waiting: (() => void)[] = [];
  const deleted: { ids: string[]; before: Row[] }[] = [];
  /** A save that answers late, fails now and then, and says what it got. */
  const save = (what: string, ids: string[], answer?: () => unknown) => (now: (id: string) => string, before: () => Row[]) => {
    say(`sends ${what}`, [ids.map(now), before()]);
    return new Promise<never>((yes, no) => void waiting.push(() => (next() < 0.3 ? no(new Error("500")) : yes(answer?.() as never))));
  };
  const queues = () => (next() < 0.3 ? [pick(["one", "two"])] : []);
  const steps = [
    function add() {
      const row = { id: `new${++made}`, name: "new" };
      return result.current.change({ ids: [row.id], creates: true, queues: queues(), apply: addItem(row), save: save("add", [row.id], () => ({ id: `s${++made}` })) });
    },
    function rename() {
      const id = pick(result.current.current())?.id ?? "a";
      return result.current.change({ ids: [id], queues: queues(), apply: patchItems<Row>([id], { name: `v${++made}` }), save: next() < 0.2 ? undefined : save("rename", [id]) });
    },
    function remove() {
      const before = result.current.current();
      const ids = before.length ? [pick(before).id] : [];
      deleted.push({ ids, before });
      return result.current.change({ ids, queues: queues(), apply: dropItems<Row>(ids), save: save("remove", ids) });
    },
    function undo() {
      const { ids, before } = deleted.pop() ?? { ids: [], before: [] };
      const renews = next() < 0.5;
      return result.current.change({ ids, creates: true, apply: restoreItems(ids, before), save: save("undo", ids, () => ids.map((id) => ({ id: renews ? `s${++made}` : id }))) });
    },
    function tag() {
      const { tags } = result.current;
      const id = pick(result.current.current())?.id ?? "a";
      const tag = { id: `tag${++made}`, name: "tag" };
      void tags.change({ ids: [tag.id], creates: true, apply: addItem(tag), save: save("tag", [tag.id], () => ({ id: `t${++made}` })) });
      return result.current.change({ ids: [id], apply: (list, now) => patchItems<Row>([id], { name: tags.currentId(tag.id) })(list, now), save: save("name", [id]) });
    },
  ];
  const answer = () => waiting.splice(Math.floor(next() * waiting.length), 1)[0]?.();

  for (let turn = 0; turn < 30; turn++) {
    await act(async () => {
      for (let n = next() < 0.4 ? 3 : 1; n > 0; n--) {
        if (next() < 0.65) void pick(steps)().then((failed) => say("ends", failed ?? null));
        else answer();
        say("has", result.current.current());
      }
    });
    if (next() < 0.2) rows = [...rows].reverse().map((row) => ({ ...row }));
    act(send);
  }
  while (waiting.length) await act(async () => answer());
  say("ends with", result.current.items);
  unmount();
  return log;
}

test("remembering what a change made shows, sends and says the same", async () => {
  vi.stubGlobal("WeakMap", class extends WeakMap { get = () => undefined });
  vi.resetModules();
  const forgets = (await import("@/lib/use-saved-list")) as Hook;
  vi.unstubAllGlobals();
  expect(forgets.useSavedList).not.toBe(remembers.useSavedList);
  for (let seed = 1; seed <= SEEDS; seed++) expect(await play(seed, remembers), `seed ${seed}`).toEqual(await play(seed, forgets));
});

// @vitest-environment jsdom
import * as React from "react";
import { act, render, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { ParleyApi } from "@/components/parley/app/api";
import { ParleyProvider, useParley } from "@/components/parley/app/store";
import type { FormAnswer } from "@/lib/form-model";

/** The app with five answers to one form. */
async function answered() {
  const list = Array.from({ length: 5 }, (_, i) => ({ id: `a${i}`, formId: "f", startedAt: "2026-01-01", finishedAt: "2026-01-01", values: {}, hidden: {} })) as FormAnswer[];
  const api = { load: async () => ({ forms: [{ id: "f", answers: 5 }] }), loadAnswers: async () => list, changeAnswers: vi.fn(async () => undefined as unknown), deleteAnswers: vi.fn(async () => undefined as unknown) };
  const { result } = renderHook(useParley, { wrapper: ({ children }) => <ParleyProvider api={api as unknown as ParleyApi}>{children}</ParleyProvider> });
  await waitFor(() => expect(result.current.data).toBeTruthy());
  await act(async () => void (await result.current.store.loadAnswers("f")));
  return { api, store: result.current.store, now: () => result.current.answers.f as FormAnswer[], count: () => result.current.data!.forms[0].answers };
}

it("stars the picked answers and no other, and takes it back when it was not saved", async () => {
  const { api, store, now } = await answered();
  await act(async () => void (await store.changeAnswers("f", ["a1", "a3"], { starred: true })));
  expect(now().map((one) => !!one.starred)).toEqual([false, true, false, true, false]);

  api.changeAnswers.mockRejectedValue(new Error("No connection"));
  await act(async () => void (await store.changeAnswers("f", ["a0", "a1"], { starred: false })));
  expect(now().map((one) => !!one.starred)).toEqual([false, true, false, true, false]);
});

it("deletes the picked answers, and none when it was not saved", async () => {
  const { api, store, now, count } = await answered();
  api.deleteAnswers.mockResolvedValueOnce({ error: "Not now" });
  await act(async () => void (await store.deleteAnswers("f", ["a0"])));
  expect(now()).toHaveLength(5);
  await act(async () => void (await store.deleteAnswers("f", ["a0", "a4"])));
  expect(now().map((one) => one.id)).toEqual(["a1", "a2", "a3"]);
  expect(count()).toBe(3);
});

/** A part of the app that shows the answers to one form. */
function Answers({ id }: { id: string }) {
  const { data, answers, store } = useParley();
  const isIn = !!data;
  React.useEffect(() => (isIn ? store.show("answers", id) : undefined), [store, id, isIn]);
  return <p>{`${id}: ${(answers[id] as FormAnswer[] | undefined)?.length ?? "none"}`}</p>;
}

/** The app next to a server that others change, with one page open for each form in `open`. */
async function beside(open: string[], load?: () => Promise<unknown>) {
  const server: Record<string, number> = { a: 1, b: 1, c: 1 };
  let tell = () => {};
  const answersTo = (id: string) => Array.from({ length: server[id] }, (_, n) => ({ id: `${id}${n}` })) as FormAnswer[];
  const forms = ["a", "b", "c"].map((id) => ({ id, name: id, draft: { questions: [] }, connections: [], answers: 1 }));
  const api = {
    load: vi.fn(load ?? (async () => ({ forms, members: [], spaces: [] }))),
    loadAnswers: vi.fn(async (id: string) => answersTo(id)),
    signOut: async () => undefined,
    saveForm: vi.fn(async () => undefined),
    watch: (run: () => void) => ((tell = run), () => {}),
  };
  let store!: ReturnType<typeof useParley>["store"];
  function Store() {
    const parley = useParley();
    React.useEffect(() => void (store = parley.store));
    return null;
  }
  /* The router keeps the pages that were left, hidden. */
  const app = (now: string[]) => (
    <ParleyProvider api={api as unknown as ParleyApi}>
      <Store />
      {open.map((id) => <React.Activity key={id} mode={now.includes(id) ? "visible" : "hidden"}><Answers id={id} /></React.Activity>)}
    </ParleyProvider>
  );
  const view = render(app(open));
  const quiet = () => act(async () => void (await new Promise((done) => setTimeout(done, 5))));
  await quiet();
  api.load.mockClear();
  api.loadAnswers.mockClear();
  return {
    api, server, quiet, answersTo, store: () => store,
    /** Someone else changes something. */
    outside: async (times = 1) => act(async () => { for (let n = 0; n < times; n++) tell(); }),
    turnTo: (...now: string[]) => act(async () => view.rerender(app(now))),
    asked: () => api.loadAnswers.mock.calls.map(([id]) => id),
    text: (id: string) => view.container.textContent!.match(new RegExp(`${id}: (none|\\d+)`))![1],
  };
}
function look(state: "visible" | "hidden") {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
  return act(async () => void document.dispatchEvent(new Event("visibilitychange")));
}
afterEach(() => vi.restoreAllMocks());

it("asks only for the list on the open page, and for another one once its page is back", async () => {
  const { server, outside, quiet, turnTo, asked, text } = await beside(["a", "b", "c"]);
  await turnTo("a");
  Object.assign(server, { a: 2, b: 5 });
  await outside();
  await quiet();
  expect(asked()).toEqual(["a"]);
  expect(text("a")).toBe("2");
  await turnTo("b");
  await quiet();
  expect(asked()).toEqual(["a", "b"]);
  expect(text("b")).toBe("5");
});

it("reads many changes in a row twice at most, and shows the last one", async () => {
  const { api, server, outside, quiet, turnTo, text } = await beside(["a"]);
  await turnTo("a");
  server.a = 7;
  await outside(10);
  await quiet();
  expect(api.load.mock.calls.length).toBeLessThanOrEqual(2);
  expect(text("a")).toBe("7");
});

it("does not lose a change that comes in during a read", async () => {
  const { api, server, answersTo, outside, quiet, text } = await beside(["a"]);
  let answer = () => {};
  api.loadAnswers.mockImplementationOnce((id) => { const old = answersTo(id); return new Promise((done) => (answer = () => done(old))); });
  await outside();
  await quiet();
  server.a = 3;
  await outside();
  await quiet();
  expect(api.load).toHaveBeenCalledTimes(1);
  await act(async () => answer());
  await quiet();
  expect(text("a")).toBe("3");
});

it("keeps the newer answer when an older one comes in after it", async () => {
  const { api, server, answersTo, outside, quiet, turnTo, text } = await beside(["a"]);
  let answer = () => {};
  api.loadAnswers.mockImplementationOnce((id) => { const old = answersTo(id); return new Promise((done) => (answer = () => done(old))); });
  await outside();
  await quiet();
  server.a = 4;
  await turnTo();
  await turnTo("a");
  await quiet();
  expect(text("a")).toBe("4");
  await act(async () => answer());
  await quiet();
  expect(text("a")).toBe("4");
});

it("goes on after a read that failed, and keeps what it had", async () => {
  const { api, server, outside, quiet, text } = await beside(["a"]);
  server.a = 6;
  api.load.mockRejectedValueOnce(new Error("No connection"));
  await outside();
  await quiet();
  expect(text("a")).toBe("1");
  api.loadAnswers.mockRejectedValueOnce(new Error("No connection"));
  await outside();
  await quiet();
  expect(text("a")).toBe("1");
  await outside();
  await quiet();
  expect(text("a")).toBe("6");
});

it("goes on after a read that nobody answers", async () => {
  const { api, server, outside, text } = await beside(["a"]);
  vi.useFakeTimers();
  try {
    api.load.mockImplementationOnce(() => new Promise(() => {}));
    server.a = 6;
    await outside(2);
    expect(text("a")).toBe("1");
    await act(async () => void (await vi.advanceTimersByTimeAsync(20_000)));
    expect(text("a")).toBe("6");
  } finally {
    vi.useRealTimers();
  }
});

it("reads nothing in a hidden tab, and once when someone is back", async () => {
  const { api, server, outside, quiet, text } = await beside(["a"]);
  await look("hidden");
  server.a = 8;
  for (let n = 0; n < 5; n++) await outside();
  await quiet();
  expect(api.load).not.toHaveBeenCalled();
  await look("visible");
  await quiet();
  expect(api.load).toHaveBeenCalledTimes(1);
  expect(text("a")).toBe("8");
  await look("hidden");
  await look("visible");
  await quiet();
  expect(api.load).toHaveBeenCalledTimes(1);
});

it("shows nothing of who signed out, also when an answer comes in late", async () => {
  const { api, store, answersTo, outside, quiet, text } = await beside(["a"]);
  let answer = () => {};
  api.loadAnswers.mockImplementationOnce((id) => new Promise((done) => (answer = () => done(answersTo(id)))));
  await outside();
  await quiet();
  await act(async () => void (await store().signOut()));
  api.loadAnswers.mockClear();
  await act(async () => answer());
  await outside();
  await quiet();
  expect(text("a")).toBe("none");
  expect(api.loadAnswers).not.toHaveBeenCalled();
});

it("keeps the words that are not saved yet when another tab changes the same form", async () => {
  const { api, store, outside, quiet } = await beside(["a"]);
  await act(async () => store().changeDraft("a", (now) => ({ ...now, words: "mine" }) as unknown as typeof now));
  await outside(3);
  await quiet();
  expect(store().get().data!.forms[0].draft).toMatchObject({ words: "mine" });
  await act(async () => void (await store().keep("a")));
  expect(api.saveForm).toHaveBeenLastCalledWith(expect.objectContaining({ draft: expect.objectContaining({ words: "mine" }) }));
});

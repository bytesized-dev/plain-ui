import { beforeEach, expect, test, vi } from "vitest";

/*
 * The film of a product on its way from a card to the preview (components/site/product-film.ts). In Safari's engine it can stand
 * still after that. Then a fresh one takes over, and its last picture lies over the place until that one shows. jsdom plays
 * nothing, so each video here does what the test says.
 */
type Fake = HTMLVideoElement & { now: { at: number; paused: boolean; ready: number } };
const film = () => [...document.querySelectorAll<Fake>("video")];
const last = (place: HTMLElement) => place.querySelector("canvas");

let tellSeen: (target: Element) => void;
let tellGone: (target: Element) => void;
let answer: () => Promise<Response>;
let filmFor: typeof import("@/components/site/product-film").filmFor;

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  document.body.innerHTML = "";
  sessionStorage.clear();
  const now = (el: HTMLVideoElement) => ((el as Fake).now ??= { at: 0, paused: true, ready: 0 });
  const proto = HTMLMediaElement.prototype;
  for (const [name, get] of Object.entries({ paused: (el: Fake) => now(el).paused, readyState: (el: Fake) => now(el).ready, duration: () => 30, seeking: () => false }))
    Object.defineProperty(proto, name, { configurable: true, get() { return get(this); } });
  Object.defineProperty(proto, "currentTime", { configurable: true, get() { return now(this).at; }, set(at: number) { now(this).at = at; } });
  proto.play = function () { now(this as Fake).paused = false; return Promise.resolve(); };
  proto.pause = function () { now(this as Fake).paused = true; };
  proto.load = () => {};
  HTMLCanvasElement.prototype.getContext = (() => ({ drawImage() {} })) as never;
  URL.createObjectURL = () => "blob:film";
  URL.revokeObjectURL = () => {};
  answer = async () => new Response("film");
  vi.stubGlobal("fetch", () => answer());
  vi.stubGlobal("IntersectionObserver", class {
    constructor(tell: (entries: object[]) => void) { tellSeen = (target) => tell([{ target, isIntersecting: true, intersectionRatio: 1 }]); tellGone = (target) => tell([{ target, isIntersecting: false, intersectionRatio: 0 }]); }
    observe() {}
    unobserve() {}
  });
  ({ filmFor } = await import("@/components/site/product-film"));
});

const place = () => document.body.appendChild(document.createElement("div"));

/** What a browser tells of a video that has loaded, gone to its moment and plays. */
async function shows(el: Fake) {
  el.now.ready = 4;
  el.dispatchEvent(new Event("loadedmetadata"));
  el.dispatchEvent(new Event("seeked"));
  await vi.advanceTimersByTimeAsync(300);
  el.dispatchEvent(new Event("playing"));
}

/** It plays in a card, comes to the preview and stands still there for so long that a fresh one is asked for. */
async function stuck() {
  const [card, preview] = [place(), place()];
  const loft = filmFor("loft");
  loft.show(card);
  tellSeen(card);
  await vi.advanceTimersByTimeAsync(400);
  const [first] = film();
  await shows(first);
  expect(first.dataset.shows).toBe("");
  first.now.at = 5;
  loft.show(preview, { sharp: true });
  tellSeen(preview);
  expect(last(preview)).not.toBeNull();
  /* It has to load again, so the one before is not taken away at once. */
  first.now.ready = 2;
  await vi.advanceTimersByTimeAsync(1100);
  expect(first.dataset.shows).toBeUndefined();
  return { first, preview };
}
/** The small one is played from memory. The large one that was on its way with the one before can still be here. */
const fresh = (first: Fake) => film().find((el) => el !== first && el.src.startsWith("blob:"))!;

test("the last picture of a film stays when the one that stood still goes on, until the fresh one shows", async () => {
  const { first, preview } = await stuck();
  for (let at = 5; at < 7; at += 0.1) {
    first.now.at = at;
    await vi.advanceTimersByTimeAsync(100);
  }
  expect(last(preview)).not.toBeNull();
  await shows(fresh(first));
  await vi.advanceTimersByTimeAsync(50);
  expect(fresh(first).dataset.shows).toBe("");
  expect(last(preview)).toBeNull();
});

test("the last picture of a film stays on a slow computer too, where the fresh one takes long", async () => {
  const { first, preview } = await stuck();
  await vi.advanceTimersByTimeAsync(20_000);
  expect(last(preview)).not.toBeNull();
  await shows(fresh(first));
  await vi.advanceTimersByTimeAsync(50);
  expect(last(preview)).toBeNull();
});

test("the still comes back when the fresh one can't load", async () => {
  const { first, preview } = await stuck();
  for (const el of film()) if (el !== first) el.dispatchEvent(new Event("error"));
  /* The large one is asked for then, and can't load either. */
  await vi.advanceTimersByTimeAsync(300);
  for (const el of film()) if (el !== first) el.dispatchEvent(new Event("error"));
  await vi.advanceTimersByTimeAsync(300);
  expect(film().filter((el) => el.dataset.shows === "")).toEqual([]);
  expect(last(preview)).toBeNull();
});

test("a long list keeps the films of only a few cards that left the window", async () => {
  const cards = Array.from({ length: 20 }, (_, n) => ({ at: place(), name: `part-${n}.12345678.same` }));
  for (const { at, name } of cards) {
    filmFor(name).show(at);
    tellSeen(at);
    await vi.advanceTimersByTimeAsync(400);
    await shows(at.querySelector<Fake>("video")!);
    tellGone(at);
  }
  await vi.advanceTimersByTimeAsync(100);
  expect(film().length).toBe(12);
  expect(film().every((el) => el.now.paused)).toBe(true);
  /* The first one is asked for again when someone is back, and begins at its beginning. */
  tellSeen(cards[0].at);
  await vi.advanceTimersByTimeAsync(400);
  expect(cards[0].at.querySelector<Fake>("video")).not.toBeNull();
});

test("the film of a card waits while something covers the list", async () => {
  const main = document.body.appendChild(document.createElement("main"));
  const at = main.appendChild(document.createElement("div"));
  filmFor("part.12345678.same").show(at);
  tellSeen(at);
  await vi.advanceTimersByTimeAsync(400);
  await shows(at.querySelector<Fake>("video")!);
  main.toggleAttribute("inert", true);
  await vi.advanceTimersByTimeAsync(300);
  expect(at.querySelector<Fake>("video")!.now.paused).toBe(true);
  main.toggleAttribute("inert", false);
  await vi.advanceTimersByTimeAsync(300);
  expect(at.querySelector<Fake>("video")!.now.paused).toBe(false);
});

test("a card under a view gets its film back when the view goes", async () => {
  const [card, above] = [place(), place()];
  const part = filmFor("part.12345678.same");
  part.show(card);
  tellSeen(card);
  await vi.advanceTimersByTimeAsync(400);
  await shows(card.querySelector<Fake>("video")!);
  part.show(above);
  tellSeen(above);
  await vi.advanceTimersByTimeAsync(400);
  expect(above.querySelector("video")).not.toBeNull();
  part.leave(above);
  await vi.advanceTimersByTimeAsync(50);
  tellSeen(card);
  await vi.advanceTimersByTimeAsync(400);
  expect(card.querySelector("video")).not.toBeNull();
  /* A card that left the page first gets nothing back. */
  part.show(above);
  part.leave(card);
  part.leave(above);
  await vi.advanceTimersByTimeAsync(400);
  expect(card.querySelector<Fake>("video")?.now.paused ?? true).toBe(true);
});

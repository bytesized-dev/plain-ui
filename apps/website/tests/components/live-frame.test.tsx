import { act, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { LiveFrame, warm, type LiveItem } from "@/components/site/live-frame";

/* What each test shows is another thing, because the frame stays between them as it does on the site. */
const shows = (item: LiveItem, onReady?: (live: string) => void) => (
  <LiveFrame item={item} title="A preview" onReady={onReady} />
);
const frame = () => document.querySelector("iframe")!;
const says = (data: object) => act(() => window.dispatchEvent(new MessageEvent("message", { data, origin: location.origin, source: frame().contentWindow })));

test("it is ready when what was asked for is drawn, and the next thing opens in the same frame", () => {
  const ready = vi.fn();
  const { container, rerender } = render(shows({ live: "/view/one" }, ready));
  const box = container.querySelector("[aria-busy]")!;
  const first = frame();
  const sent = vi.spyOn(first.contentWindow!, "postMessage");
  expect(box.getAttribute("aria-busy")).toBe("true");
  says({ hello: true });
  expect(sent).toHaveBeenLastCalledWith({ open: "/view/one", mode: "dark" }, location.origin);
  says({ drawn: "/view/one" });
  expect(box.hasAttribute("data-ready")).toBe(true);
  expect(ready).toHaveBeenLastCalledWith("/view/one");

  rerender(shows({ live: "/view/two" }, ready));
  expect(frame()).toBe(first);
  expect(sent).toHaveBeenLastCalledWith({ open: "/view/two", mode: "dark" }, location.origin);
  expect(box.hasAttribute("data-ready")).toBe(false);
  /* A late answer about the one before says nothing about this one. */
  says({ drawn: "/view/one" });
  expect(box.hasAttribute("data-ready")).toBe(false);
  says({ drawn: "/view/two" });
  expect(ready).toHaveBeenLastCalledWith("/view/two");
});

test("one that breaks says so, and loads again", () => {
  render(shows({ live: "/view/three" }));
  const before = frame();
  says({ drawn: "/view/three" });
  says({ failed: true });
  expect(screen.getByRole("alert").textContent).toContain("The preview did not load.");
  act(() => screen.getByRole("button", { name: "Try again" }).click());
  expect(screen.queryByRole("alert")).toBeNull();
  expect(frame()).not.toBe(before);
});

test("someone else's message is not listened to", () => {
  const { container } = render(shows({ live: "/view/four" }));
  act(() => window.dispatchEvent(new MessageEvent("message", { data: { drawn: "/view/four" }, origin: "https://elsewhere.example", source: frame().contentWindow })));
  expect(container.querySelector("[data-ready]")).toBeNull();
});

test("one that got ready before the click is there at once, and one that broke meanwhile gets another try", () => {
  warm({ live: "/view/six" });
  expect(frame().closest("#live-frames"), "It waits out of sight").not.toBeNull();
  says({ drawn: "/view/six" });
  const { container, unmount: leave } = render(shows({ live: "/view/six" }));
  /* jsdom can't move a frame without loading it, as Safari can't, so it is asked for again there. */
  says({ hello: true });
  says({ drawn: "/view/six" });
  expect(container.querySelector("[data-ready]")).not.toBeNull();
  leave();
  warm({ live: "/view/seven" });
  says({ failed: true });
  render(shows({ live: "/view/seven" }));
  expect(screen.queryByRole("alert")).toBeNull();
});

test("a page that never says anything is one that did not load", () => {
  vi.useFakeTimers();
  render(shows({ live: "/view/eight" }));
  act(() => void frame().dispatchEvent(new Event("load")));
  act(() => void vi.advanceTimersByTime(4000));
  expect(screen.queryByRole("alert")).toBeNull();
  act(() => void vi.advanceTimersByTime(2000));
  expect(screen.getByRole("alert").textContent).toContain("The preview did not load.");
  vi.useRealTimers();
});

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, onTestFinished, test, vi } from "vitest";

import { SearchDialog } from "@/components/site/search-dialog";
import type { Entry } from "@/lib/library";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/" }));

const icon = (title: string, words: string): Entry => ({ kind: "icon", title, text: "", from: "", href: `/icons/${title.toLowerCase()}`, pro: false, words });
const ENTRIES: Entry[] = [
  { kind: "component", title: "Bell menu", text: "", from: "Overlays", href: "/components/bell-menu", pro: false, words: "" },
  icon("Bell", "notification alert"),
  icon("Umbrella", "rain weather"),
];
const DRAWN = { "/icons/bell": '<path d="M1 1" />', "/icons/umbrella": '<path d="M2 2" />' };

/* The words are there at once. A test says when the drawings come, or that they don't. */
let drawings: PromiseWithResolvers<Response>;
const asked = vi.fn();
beforeEach(() => {
  vi.resetModules();
  asked.mockClear();
  drawings = Promise.withResolvers();
  vi.stubGlobal("fetch", (address: string) => {
    asked(address);
    if (address === "/api/docs-search") return Promise.resolve(Response.json([]));
    return address === "/api/library" ? Promise.resolve(Response.json(ENTRIES)) : drawings.promise;
  });
});

function Search({ query, Dialog, open = true }: { query: string; Dialog: typeof SearchDialog; open?: boolean }) {
  return <Dialog open={open} onOpenChange={() => {}} query={query} onQueryChange={() => {}} />;
}
const open = async (query: string) => {
  /* A copy of its own, because the lists are kept for the whole page. */
  const { SearchDialog: Dialog } = await import("@/components/site/search-dialog");
  const { rerender } = render(<Search query={query} Dialog={Dialog} />);
  return (next: string, open = true) => rerender(<Search query={next} Dialog={Dialog} open={open} />);
};
const options = () => screen.getAllByRole("option").map((one) => [one.id, one.getAttribute("aria-selected")]);

test("an icon is found before its drawing is there, and nothing moves when that comes", async () => {
  await open("umbrella");
  const option = await screen.findByRole("option", { name: "Umbrella" });
  expect(option.getAttribute("aria-selected")).toBe("true");
  expect(screen.queryByText(/Nothing fits/)).toBeNull();
  expect(option.querySelector("svg path")).toBeNull();
  await act(async () => drawings.resolve(Response.json(DRAWN)));
  await waitFor(() => expect(option.querySelector("svg path")).not.toBeNull());
  expect(option.isConnected).toBe(true);
});

test("what Enter opens stays the same when the drawings come", async () => {
  await open("bell");
  await screen.findByRole("option", { name: "Bell" });
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
  const before = options();
  await act(async () => drawings.resolve(Response.json(DRAWN)));
  await waitFor(() => expect(asked).toHaveBeenCalledWith("/api/icon-shapes"));
  expect(options()).toEqual(before);
});

test("the drawings wait for the words, and are asked for again with the next letter when they fail", async () => {
  const type = await open("umb");
  expect(asked.mock.calls).toEqual([["/api/library"], ["/api/docs-search"]]);
  await screen.findByRole("option", { name: "Umbrella" });
  /* They are asked for by an effect, which can run after the option is there. */
  await waitFor(() => expect(asked.mock.calls).toEqual([["/api/library"], ["/api/docs-search"], ["/api/icon-shapes"]]));
  await act(async () => drawings.reject(new Error("offline")));
  expect(screen.getByRole("option", { name: "Umbrella" })).toBeTruthy();
  drawings = Promise.withResolvers();
  drawings.resolve(Response.json(DRAWN));
  type("umbr");
  await waitFor(() => expect(screen.getByRole("option", { name: "Umbrella" }).querySelector("svg path")).not.toBeNull());
});

/* The list of a slow connection, and what is clicked. */
async function slow(query: string) {
  const words = Promise.withResolvers<Response>();
  vi.stubGlobal("fetch", (address: string) => (address === "/api/library" ? words.promise : address === "/api/docs-search" ? Promise.resolve(Response.json([])) : drawings.promise));
  const opened = vi.fn((e: MouseEvent) => e.preventDefault());
  document.addEventListener("click", opened);
  onTestFinished(() => document.removeEventListener("click", opened));
  const type = await open(query);
  return { opened, type, arrive: () => act(async () => words.resolve(Response.json(ENTRIES))) };
}

test("Enter that comes before the list opens the best one when the list is there, with the keys that were held", async () => {
  const { opened, arrive } = await slow("umbrella");
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter", metaKey: true });
  expect(opened).not.toHaveBeenCalled();
  await arrive();
  await waitFor(() => expect(opened).toHaveBeenCalledTimes(1));
  expect((opened.mock.calls[0][0].target as Element).closest("a")!.getAttribute("href")).toBe("/icons/umbrella");
  expect(opened.mock.calls[0][0].metaKey).toBe(true);
});

test("Enter that comes before the list opens nothing once the search is closed", async () => {
  /* Closing takes a moment, and the list can come in it. */
  const closing = vi.spyOn(window, "getComputedStyle").mockImplementation(() => ({ display: "block", get animationName() { return String(Math.random()); } }) as CSSStyleDeclaration);
  onTestFinished(() => closing.mockRestore());
  const { opened, type, arrive } = await slow("umbrella");
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  type("umbrella", false);
  expect(document.querySelector("[data-search]")).not.toBeNull();
  await arrive();
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
  expect(opened).not.toHaveBeenCalled();
});

import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { drawingOf } from "@/components/docs/icon-outlines";
import { IconsApp } from "@/components/plain-icons/app";
import type { ListedIcon } from "@/components/plain-icons/types";
import { ICONS, ICON_CATEGORIES } from "@/lib/icons";

vi.mock("@/lib/accounts", async (real) => ({ ...(await real<typeof import("@/lib/accounts")>()), ACCOUNTS_ON: true }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {}, prefetch() {} }), useSearchParams: () => new URLSearchParams(window.location.search), usePathname: () => window.location.pathname }));
vi.hoisted(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
});

const PRO: ListedIcon = { name: "of-pro", title: "Of Pro", category: ICON_CATEGORIES[0].id, words: "", sheet: { category: ICON_CATEGORIES[0].id, at: 0, version: "one" } };
/* What the server answers: a drawing for the one Pro icon of this list. */
const DRAWN = { icons: { "of-pro": drawingOf("heart") } };
const FREE = ICONS.slice(0, 3);
const LISTED = [...FREE, PRO];
const app = () => render(<IconsApp listed={LISTED} outlines={Object.fromEntries(FREE.map(({ name }) => [name, drawingOf(name)]))} total={LISTED.length} free={FREE.length} />);

const asked: (string | undefined)[] = [];
/* Each test has keys of its own, because what a key opened is remembered for as long as the page is. */
function server(right: string) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (address, init) => {
    if (address !== "/api/pro-icons") return new Response("{}", { status: 404 });
    const key = new Headers(init?.headers).get("Authorization")?.replace("Bearer ", "");
    asked.push(key);
    return key === right ? Response.json(DRAWN) : Response.json({ error: "That key is wrong, was replaced, or its plan ended." }, { status: 403 });
  });
}

const headings = () => screen.getAllByRole("heading", { level: 2 }).map((one) => one.textContent);
const LOCKED = ["1 more icon with Plain Pro"];
/* What the line over the wall says there are. */
const allCount = () => document.querySelector("[aria-live=polite]")!.textContent;
const card = () => document.querySelector(`[data-item="of-pro"]`)!;

beforeEach(() => {
  window.history.replaceState(null, "", "/icons");
  localStorage.clear();
  asked.length = 0;
});
afterEach(() => vi.restoreAllMocks());

test("a visitor asks for nothing, and has the way to paste a key", () => {
  server("never");
  app();
  expect(headings()).toEqual(LOCKED);
  expect(screen.getByRole("button", { name: "I have a key" })).toBeTruthy();
  expect(asked).toEqual([]);
});

test("a pasted key opens every icon and stays in the browser, until it is removed", async () => {
  server("PLAIN-right-key-1");
  app();
  expect(allCount()).toBe(`${FREE.length} free icons`);
  fireEvent.click(screen.getByRole("button", { name: "I have a key" }));
  const window_ = within(await screen.findByRole("dialog", { name: "Unlock every icon" }));
  fireEvent.change(window_.getByLabelText("License key"), { target: { value: "PLAIN-wrong-key" } });
  fireEvent.click(window_.getByRole("button", { name: "Unlock" }));
  expect(await window_.findByText("That key is wrong, was replaced, or its plan ended.")).toBeTruthy();
  expect(localStorage.getItem("plain-license")).toBeNull();

  fireEvent.change(window_.getByLabelText("License key"), { target: { value: " PLAIN-right-key-1 " } });
  fireEvent.click(window_.getByRole("button", { name: "Unlock" }));
  expect(await screen.findByRole("region", { name: "Icons" })).toBeTruthy();
  expect(localStorage.getItem("plain-license")).toBe("PLAIN-right-key-1");
  expect(allCount()).toBe(`${LISTED.length} icons`);
  /* One list, with no price to choose by and no badge. */
  expect(card().querySelector("a svg")).not.toBeNull();
  expect(card().textContent).toBe("Of Pro");

  /* The Pro icon is used like a free one, with the registry of Pro. */
  fireEvent.click(card().querySelector("a")!);
  const bar = within(screen.getByRole("region", { name: "Of Pro" }));
  expect(bar.getByText("npx shadcn@latest add @plain-pro/icon-of-pro")).toBeTruthy();
  expect(bar.getByRole("button", { name: /Download/ })).toBeTruthy();
  expect(bar.getByRole("button", { name: "Copy SVG" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Remove license key" }));
  expect(headings()).toEqual(LOCKED);
  expect(localStorage.getItem("plain-license")).toBeNull();
});

test("a kept key opens the icons with the page", async () => {
  localStorage.setItem("plain-license", "PLAIN-right-key-2");
  server("PLAIN-right-key-2");
  app();
  expect(await screen.findByRole("region", { name: "Icons" })).toBeTruthy();
  expect(asked).toEqual(["PLAIN-right-key-2"]);
});

test("a key that stopped working is forgotten", async () => {
  localStorage.setItem("plain-license", "PLAIN-old-key");
  server("another");
  app();
  await act(() => new Promise((done) => setTimeout(done, 20)));
  expect(localStorage.getItem("plain-license")).toBeNull();
  expect(headings()).toEqual(LOCKED);
});

test("a key removed in another tab closes the icons here too, also where the page thinks of a member", async () => {
  /* The session ended, and the cookie still says Pro: the key is what opens them. */
  document.cookie = "plain_account=pro; Path=/";
  localStorage.setItem("plain-license", "PLAIN-right-key-3");
  const answers = server("PLAIN-right-key-3");
  const fetched = answers.getMockImplementation()!;
  answers.mockImplementation((address, init) => {
    if (address === "/api/pro-icons" && !new Headers(init?.headers).has("Authorization")) return Promise.resolve(Response.json({ error: "Sign in, or add your license key." }, { status: 401 }));
    /* The server ends the session's cookie with the same answer that says it is over. */
    if (address === "/api/account") {
      document.cookie = "plain_account=; Max-Age=0; Path=/";
      return Promise.resolve(Response.json({}, { status: 401 }));
    }
    return fetched(address, init);
  });
  app();
  expect(await screen.findByRole("region", { name: "Icons" })).toBeTruthy();

  await act(async () => {
    localStorage.removeItem("plain-license");
    window.dispatchEvent(new StorageEvent("storage", { key: "plain-license" }));
  });
  expect(headings()).toEqual(LOCKED);
});

test("a member whose icons don't come is told so, and can ask again", async () => {
  document.cookie = "plain_account=pro; Path=/";
  let down = true;
  vi.spyOn(globalThis, "fetch").mockImplementation(async (address) => (address === "/api/pro-icons" && !down ? Response.json(DRAWN) : new Response("{}", { status: 503 })));
  app();
  expect(screen.getByRole("status").textContent).toBe("Unlocking 1 Pro icon");
  expect(await screen.findByText("Your Pro icons didn't load.")).toBeTruthy();

  down = false;
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("region", { name: "Icons" })).toBeTruthy();
  document.cookie = "plain_account=; Max-Age=0; Path=/";
});

test("someone signed in without Pro is told where to add what they bought", () => {
  server("never");
  document.cookie = "plain_account=free";
  app();
  expect(screen.getByRole("link", { name: "Find your purchase" }).getAttribute("href")).toBe("/account");
  expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
  document.cookie = "plain_account=; Max-Age=0";
});

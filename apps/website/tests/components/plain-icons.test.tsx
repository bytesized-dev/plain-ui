import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";

import { drawingOf } from "@/components/docs/icon-outlines";
import { IconsApp } from "@/components/plain-icons/app";
import { FIRST, TOGETHER, type ListedIcon } from "@/components/plain-icons/types";
import { iconSvg } from "@/lib/icon-svg";
import { ICONS, ICON_CATEGORIES, iconUsage } from "@/lib/icons";
import { ON_SALE } from "@/lib/pricing";

/* The card for the email is only where accounts are on. */
vi.mock("@/lib/accounts", async (real) => ({ ...(await real<typeof import("@/lib/accounts")>()), ICONS_BY_EMAIL: true }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {}, prefetch() {} }), useSearchParams: () => new URLSearchParams(window.location.search), usePathname: () => window.location.pathname }));

/* Stands in for the browser: a test says which places are near. A few that follow each other are watched by the first of them. next/link has an observer of its own, so take the one that watches icons. */
type Entry = { target: Element; isIntersecting: boolean };
const cards = vi.hoisted(() => ({ made: 0, watched: new Set<Element>(), tell: (() => {}) as (entries: Entry[]) => void }));
vi.hoisted(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(readonly call: typeof cards.tell) {}
      observe(target: Element) {
        if (!target.matches("li span")) return;
        if (cards.tell !== this.call) cards.made++;
        cards.tell = this.call;
        cards.watched.add(target);
      }
      unobserve(target: Element) {
        cards.watched.delete(target);
      }
      disconnect() {}
    },
  );
});

const OUTLINES = Object.fromEntries(ICONS.map(({ name }) => [name, drawingOf(name)]));
const app = (icons: readonly ListedIcon[] = ICONS) => render(<IconsApp listed={icons} outlines={OUTLINES} total={icons.length} free={ICONS.length} />);
const cells = () => [...document.querySelectorAll<HTMLAnchorElement>("a[data-cell]")];
const drawn = () => document.querySelectorAll("a[data-cell] svg").length;
const cell = (name: string) => document.querySelector<HTMLAnchorElement>(`[data-item="${name}"] a`)!;
/* The places of the group this one is in, by a few, and the one place that is watched among them. */
const fewOf = (name: string) => {
  const all = [...cell(name).closest("ul")!.querySelectorAll("li")];
  const from = Math.floor(all.indexOf(cell(name).closest("li")!) / TOGETHER) * TOGETHER;
  return all.slice(from, from + TOGETHER);
};
const watchedIn = (few: Element[]) => few.flatMap((place) => [...place.querySelectorAll("span")].filter((span) => cards.watched.has(span)));
const scroll = (name: string, isIntersecting: boolean) => act(async () => cards.tell(watchedIn(fewOf(name)).map((target) => ({ target, isIntersecting }))));
const isDrawn = (place: Element) => place.querySelector("svg") !== null;
const type = (words: string) => fireEvent.change(screen.getByRole("searchbox", { name: "Search icons" }), { target: { value: words } });
const dock = (title: string) => screen.getByRole("region", { name: title });
/* The kind, the style and the size are menus in the row. */
const menu = (label: string) => screen.getByRole("button", { name: new RegExp(`^${label}:`) });
const openPick = (label: string) => fireEvent.keyDown(menu(label), { key: "Enter" });
const choice = (name: string | RegExp) => screen.getByRole("menuitemradio", { name });
const openMore = (title: string) => fireEvent.keyDown(within(dock(title)).getByRole("button", { name: "More" }), { key: "Enter" });
const item = (name: string) => screen.getByRole("menuitem", { name });

const inCategory = (id: string) => ICONS.filter((icon) => icon.category === id).length;
const first = FIRST;
const places = Math.ceil(ICONS.length / TOGETHER);
const far = ICONS.findLast((icon) => icon.category === ICON_CATEGORIES.at(-1)!.id)!;

beforeEach(() => {
  window.history.replaceState(null, "", "/icons");
  localStorage.clear();
});

test("every icon has its place and its name, and only the ones near the window are drawn", async () => {
  const { unmount } = app();
  expect(cells()).toHaveLength(ICONS.length);
  expect(cell(far.name).textContent).toBe(far.title);
  expect(drawn()).toBe(first);

  await scroll(far.name, true);
  expect(fewOf(far.name).every(isDrawn)).toBe(true);
  expect(drawn()).toBe(first + fewOf(far.name).length);
  await scroll(far.name, false);
  expect(drawn()).toBe(first);

  /* One observer with one place for each few, or every motion on the page gets slow. It lets go of what is gone. */
  expect(cards.watched.size).toBe(places);
  expect(cards.made).toBe(1);
  unmount();
  expect(cards.watched.size).toBe(0);
});

test("the page from the server has the first icons drawn", () => {
  const page = document.createElement("div");
  page.innerHTML = renderToString(<IconsApp listed={ICONS} outlines={OUTLINES} total={ICONS.length} free={ICONS.length} />);
  expect(page.querySelectorAll("a[data-cell] svg")).toHaveLength(first);
  expect(page.querySelectorAll("a[data-cell]")).toHaveLength(ICONS.length);
  expect(page.textContent).toContain(`${ICONS.length} free icons`);
  expect(page.textContent).not.toContain("Tap an icon to pick it");
});

test("paper gets the whole list", () => {
  app();
  fireEvent(window, new Event("beforeprint"));
  expect(drawn()).toBe(ICONS.length);
  fireEvent(window, new Event("afterprint"));
  expect(drawn()).toBe(first);
});

test("a press picks an icon: the bar has it, the address is its own, and Close goes back", () => {
  app();
  expect(fireEvent.click(cell("bell"), { detail: 1 })).toBe(false);
  expect(window.location.pathname).toBe("/icons/bell");
  expect(cell("bell").getAttribute("aria-current")).toBe("true");
  const bar = within(dock("Bell"));
  expect(bar.getByText("npx shadcn@latest add @plain-ui/icon-bell")).toBeTruthy();
  for (const name of ["Copy SVG", "Download outline", "More", "Play the Bell icon"]) expect(bar.getByRole("button", { name }), name).toBeTruthy();
  openMore("Bell");
  for (const name of ["Copy React", "Copy install command", "Copy link"]) expect(item(name), name).toBeTruthy();
  fireEvent.keyDown(item("Copy link"), { key: "Escape" });
  /* The menu takes its own Escape, so the icon stays picked. */
  expect(dock("Bell")).toBeTruthy();
  fireEvent.click(bar.getByRole("button", { name: "Close" }));
  expect(window.location.pathname).toBe("/icons");
  expect(screen.queryByRole("region", { name: "Bell" })).toBeNull();
});

test("an address with an icon in it picks the icon, also on the way back", async () => {
  window.history.replaceState(null, "", "/icons/bell");
  app();
  await waitFor(() => expect(dock("Bell")).toBeTruthy());
});

test("Enter in Firefox, which counts it as a click, goes on to the bar too", async () => {
  app();
  const press = new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 });
  Object.defineProperty(press, "pointerType", { value: "" });
  fireEvent(cell("bell"), press);
  await waitFor(() => expect(document.activeElement).toBe(dock("Bell")));
});

test("a press for a new tab is left to the browser", () => {
  app();
  expect(cell("bell").getAttribute("href")).toBe("/icons/bell");
  fireEvent.click(cell("bell"), { metaKey: true });
  expect(screen.queryByRole("region", { name: "Bell" })).toBeNull();
});

test("the keyboard picks an icon, goes on to the bar and back with Escape", async () => {
  app();
  cell("bell").focus();
  /* Enter on a link is a click with no count. */
  fireEvent.click(cell("bell"), { detail: 0 });
  await waitFor(() => expect(document.activeElement).toBe(dock("Bell")));
  fireEvent.keyDown(dock("Bell"), { key: "Escape" });
  expect(screen.queryByRole("region", { name: "Bell" })).toBeNull();
  expect(document.activeElement).toBe(cell("bell"));
});

test("the arrow keys go from icon to icon", () => {
  app();
  const all = cells();
  all[0].focus();
  fireEvent.keyDown(all[0], { key: "ArrowRight" });
  expect(document.activeElement).toBe(all[1]);
  fireEvent.keyDown(all[1], { key: "ArrowLeft" });
  expect(document.activeElement).toBe(all[0]);
});

test("a style from the bar shows on the wall, names the download and goes into the address", () => {
  app();
  fireEvent.click(cell("bell"), { detail: 1 });
  openPick("Style");
  fireEvent.click(choice("Glass"));
  expect(window.location.search).toBe("?style=glass");
  expect(cell("bell").querySelector("filter")).not.toBeNull();
  expect(cell("bell").getAttribute("href")).toBe("/icons/bell?style=glass");
  expect(menu("Style").textContent).toBe("Glass");
  expect(within(dock("Bell")).getByRole("button", { name: "Download glass" })).toBeTruthy();
});

test("the bar counts the icons someone can use, so not the ones of Pro", () => {
  const pro = { name: "of-pro", title: "Of Pro", category: ICON_CATEGORIES[0].id, words: "", sheet: { category: ICON_CATEGORIES[0].id, at: 0, version: "one" } };
  app([...ICONS, pro]);
  const kind = ICON_CATEGORIES[0];
  openPick("Category");
  expect(choice(`All categories ${ICONS.length.toLocaleString("en")}`)).toBeTruthy();
  expect(choice(`${kind.label} ${inCategory(kind.id)}`)).toBeTruthy();
});

/* Picking an icon loads its sound. Ask for the file only when it is needed. */
test("Copy SVG and Copy React put the icon on the clipboard in the style that shows", async () => {
  const written: string[] = [];
  const texts: Promise<string>[] = [];
  vi.stubGlobal(
    "ClipboardItem",
    class {
      constructor(items: Record<string, Promise<Blob>>) {
        texts.push(items["text/plain"].then((blob) => blob.text()));
      }
    },
  );
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text: string) => void written.push(text), write: async () => void written.push(await texts.at(-1)!) } });
  const answers = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ code: [{ of: "solid", label: "SVG", code: iconSvg("camera", "solid") }] }));
  window.history.replaceState(null, "", "/icons?style=solid");
  app();
  fireEvent.click(cell("camera"), { detail: 1 });
  expect(answers).not.toHaveBeenCalledWith("/api/items/icon/camera");
  fireEvent.click(within(dock("Camera")).getByRole("button", { name: "Copy SVG" }));
  await waitFor(() => expect(written).toEqual([iconSvg("camera", "solid")]));
  openMore("Camera");
  fireEvent.click(item("Copy React"));
  await waitFor(() => expect(written[1]).toBe(iconUsage("camera", "solid")));
  expect(answers).toHaveBeenCalledWith("/api/items/icon/camera");
  answers.mockRestore();
});

test("the search of the page finds by any of an icon's words, also misspelled, and is in the address", () => {
  app();
  type("padlock");
  expect(cells().map((one) => one.getAttribute("href"))).toContain("/icons/lock");
  expect(cells().length).toBeLessThan(ICONS.length);
  expect(window.location.search).toBe("?q=padlock");
  type("padlokc");
  expect(cell("lock")).not.toBeNull();
  type("");
  expect(cells()).toHaveLength(ICONS.length);
  expect(window.location.search).toBe("");
});

test("the search looks in the category that is picked, and keeps it", async () => {
  window.history.replaceState(null, "", "/icons#icons-files");
  app();
  await waitFor(() => expect(cells()).toHaveLength(inCategory("files")));
  type("padlock");
  expect(cell("lock")).toBeNull();
  expect(screen.getByText("No icon fits. Try another word, or all categories.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Show all" }));
  expect(cells()).toHaveLength(ICONS.length);
  expect(window.location.hash).toBe("");
});

test("a kind of icon is a choice and an address", async () => {
  window.history.replaceState(null, "", "/icons#icons-files");
  app();
  await waitFor(() => expect(cells()).toHaveLength(inCategory("files")));
  openPick("Category");
  fireEvent.click(choice(/^All categories/));
  expect(cells()).toHaveLength(ICONS.length);
  expect(window.location.hash).toBe("");
});

test("the old address of an icon as a part of the page picks it", async () => {
  window.history.replaceState(null, "", "/icons#lock");
  app();
  await waitFor(() => expect(window.location.pathname).toBe("/icons/lock"));
  expect(dock("Lock")).toBeTruthy();
});

test("the drawings of a category are asked for once", async () => {
  const answers = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json(Object.fromEntries(ICONS.filter((i) => i.category === "security").map(({ name }) => [name, drawingOf(name)]))));
  render(<IconsApp listed={ICONS.filter((icon) => icon.category === "security")} outlines={{}} total={ICONS.length} free={ICONS.length} />);
  fireEvent(window, new Event("beforeprint"));
  await waitFor(() => expect(cell("lock").querySelector("svg")).not.toBeNull());
  fireEvent(window, new Event("afterprint"));
  fireEvent(window, new Event("beforeprint"));
  expect(answers.mock.calls.filter(([address]) => address === "/api/icons/security")).toHaveLength(1);
  answers.mockRestore();
});

test("the page of one icon has it picked, and asks for the others", async () => {
  window.history.replaceState(null, "", "/icons/bell");
  const answers = vi.spyOn(globalThis, "fetch").mockImplementation(async (address) => Response.json(address === "/api/icons/all" ? ICONS : { code: [] }));
  const bell = ICONS.find((icon) => icon.name === "bell")!;
  render(<IconsApp arrived={bell} outlines={{ bell: drawingOf("bell") }} total={ICONS.length} free={ICONS.length} />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bell icon");
  expect(dock("Bell")).toBeTruthy();
  await waitFor(() => expect(cells()).toHaveLength(ICONS.length));
  answers.mockRestore();
});

test("the sound is on until someone turns it off, and stays off", () => {
  const { unmount } = app();
  const sound = screen.getByRole("button", { name: "Sound" });
  expect(sound.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(sound);
  expect(sound.getAttribute("aria-pressed")).toBe("false");
  unmount();
  app();
  expect(screen.getByRole("button", { name: "Sound" }).getAttribute("aria-pressed")).toBe("false");
});

test("the icons of Pro are not on the wall, only counted and hinted at under it", async () => {
  const words = { category: ICON_CATEGORIES[0].id, words: "zzpro" };
  const pro = { ...words, name: "of-pro", title: "Of Pro", sheet: { category: ICON_CATEGORIES[0].id, at: 13, version: "one" } };
  app([ICONS[0], pro]);
  expect(cell("of-pro")).toBeNull();
  expect(screen.queryByRole("group", { name: "Price" })).toBeNull();
  const panel = screen.getByRole("region", { name: "1 more icon with Plain Pro" });
  /* Behind the words stand pictures, with nothing to press or to read. */
  const look = panel.querySelector<HTMLElement>("[data-look]")!;
  expect(look.style.getPropertyValue("--picture")).toContain("-outline.avif?v=one");
  expect([look.style.getPropertyValue("--at-x"), look.style.getPropertyValue("--at-y")]).toEqual(["1", "1"]);
  expect(look.closest("[aria-hidden]")).not.toBeNull();
  expect(within(panel).queryAllByRole("link").map((link) => link.textContent)).toEqual([ON_SALE ? "Unlock Pro" : "Get notified"]);

  /* A search that only Pro answers says so, and no card comes of it. */
  type("zzpro");
  expect(screen.getByRole("region", { name: "1 more match in Plain Pro" })).toBeTruthy();
  expect(cells()).toHaveLength(0);
});

test("the page of an icon of Pro has its picture and the way to get it, and no code", () => {
  const pro = { name: "of-pro", title: "Of Pro", category: ICON_CATEGORIES[0].id, words: "", sheet: { category: ICON_CATEGORIES[0].id, at: 13, version: "one" } };
  window.history.replaceState(null, "", "/icons/of-pro");
  render(<IconsApp listed={[ICONS[0], pro]} outlines={OUTLINES} arrived={pro} total={2} free={1} />);
  const bar = within(dock("Of Pro"));
  expect(bar.queryByRole("button", { name: /^Copy SVG|^Download/ })).toBeNull();
  expect(bar.getByText("Comes with Plain Pro.")).toBeTruthy();
  openMore("Of Pro");
  expect(screen.getAllByRole("menuitem").map((one) => one.textContent)).toEqual(["Copy link"]);
});

test("the free icons come by email, and the news box is off until it is ticked", async () => {
  const asked: unknown[] = [];
  let refuse = true;
  const answers = vi.spyOn(globalThis, "fetch").mockImplementation(async (address, init) => {
    asked.push([address, JSON.parse(init!.body as string)]);
    return refuse ? Response.json({ error: "We sent it already. Look in your inbox and in spam." }, { status: 429 }) : Response.json({ sent: true });
  });
  app();
  const card = within(await screen.findByRole("region", { name: `Get all ${ICONS.length} free icons` }));
  const email = card.getByLabelText("Email");
  fireEvent.change(email, { target: { value: "mara@example.com" } });
  fireEvent.click(card.getByRole("button", { name: "Send me the icons" }));
  expect(await card.findByText("We sent it already. Look in your inbox and in spam.")).toBeTruthy();
  refuse = false;
  fireEvent.click(card.getByRole("checkbox", { name: "Also send me news about Plain UI" }));
  fireEvent.change(email, { target: { value: "mara@example.com" } });
  fireEvent.click(card.getByRole("button", { name: "Send me the icons" }));
  expect(await screen.findByText("We sent the icons to mara@example.com. Look in spam too.")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Look in your inbox" }));
  fireEvent.click(await screen.findByRole("button", { name: "Use another email" }));
  const again = screen.getByLabelText<HTMLInputElement>("Email");
  expect(again.value).toBe("mara@example.com");
  expect(document.activeElement).toBe(again);
  expect(asked).toEqual([
    ["/api/send-icons", { email: "mara@example.com", news: false }],
    ["/api/send-icons", { email: "mara@example.com", news: true }],
  ]);
  answers.mockRestore();
});

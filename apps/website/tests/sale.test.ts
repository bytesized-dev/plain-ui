// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { SALE } from "@/lib/pricing";
import { SALE_SCRIPT } from "@/lib/sale";
import { SALE_OVER, showsSale } from "@/lib/sale-shown";

const END = Date.parse(SALE.ends);
const DAY = 86_400_000;
const html = document.documentElement;
/** Opens a page at this moment: the script of <head> runs once. */
function openAt(time: number, address = "/pricing") {
  vi.setSystemTime(time);
  window.history.replaceState(null, "", address);
  (0, eval)(SALE_SCRIPT);
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  html.removeAttribute(SALE_OVER);
  document.body.replaceChildren();
});

test("the last day in words is over everywhere when the sale ends", () => {
  const words = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "Etc/GMT+12", ...options });
  const day = { long: words({ month: "long", day: "numeric" }), short: words({ month: "short", day: "numeric" }) };
  expect([SALE.day, SALE.shortDay]).toEqual([day.long.format(END - 1), day.short.format(END - 1)]);
  /* And not a moment later than it has to. */
  expect(day.long.format(END)).not.toBe(SALE.day);
});

test("the sale shows until its last moment, and not from its end on", () => {
  openAt(END - 1);
  expect(showsSale()).toBe(true);
  html.removeAttribute(SALE_OVER);
  openAt(END);
  expect(showsSale()).toBe(false);
});

test("a page that stays open changes by itself, also one that was opened long before", () => {
  openAt(END - 60 * DAY);
  vi.advanceTimersByTime(60 * DAY - 1);
  expect(showsSale()).toBe(true);
  vi.advanceTimersByTime(1);
  expect(showsSale()).toBe(false);
});

test("the sale is over when the checkout said so, whatever the clock says", () => {
  /* The second one is where someone lands who then has to join before the checkout. */
  for (const address of ["/pricing?buy=ended", "/pricing?join=once&sale=over"]) {
    html.removeAttribute(SALE_OVER);
    openAt(END - DAY, address);
    expect(showsSale(), address).toBe(false);
  }
  html.removeAttribute(SALE_OVER);
  openAt(END - DAY, "/pricing?join=once&sale=on");
  expect(showsSale()).toBe(true);
});

test("the form to the checkout says which price the page shows", () => {
  document.body.innerHTML = `<form action="/api/buy"><input type="hidden" name="sale" value="on"></form>`;
  const form = document.querySelector("form")!;
  form.addEventListener("submit", (event) => event.preventDefault());
  const sent = () => {
    form.requestSubmit();
    return new FormData(form).get("sale");
  };
  openAt(END - 1000);
  expect(sent()).toBe("on");
  vi.advanceTimersByTime(1000);
  expect(sent()).toBe("over");
});

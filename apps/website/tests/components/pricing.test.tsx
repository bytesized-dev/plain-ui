import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { PRICE } from "@/lib/pricing";

test("before Pro is on sale, the cards show each price and no button that looks like a checkout", async () => {
  vi.resetModules();
  vi.doMock("@/lib/pricing", async (original) => ({ ...(await original<object>()), ON_SALE: false }));
  const { PricingCards: Cards } = await import("@/components/site/pricing");
  vi.doUnmock("@/lib/pricing");
  render(<Cards />);
  const [free, once, yearly] = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.closest("li")!);
  expect(free.textContent).toContain("$0");
  /* No sale either. */
  expect(once.textContent).toContain(`$${PRICE.full}once`);
  expect(within(once).queryByText(/Full price/)).toBeNull();
  expect(yearly.textContent).toContain(`$${PRICE.yearly}/ year`);
  for (const card of [once, yearly]) {
    expect(within(card).getByText("Not on sale yet")).toBeTruthy();
    /* The second one is for someone who has Pro. The styles show one of the two. */
    expect(within(card).getAllByRole("link").map((link) => [link.getAttribute("href"), link.className.includes("not-pro:hidden")])).toEqual([["/notify", false], ["/account#pro", true]]);
  }
});

test("the paid cards lead to the checkout where accounts are on", async () => {
  vi.stubEnv("NEXT_PUBLIC_ACCOUNTS", "1");
  vi.resetModules();
  vi.doMock("@/lib/pricing", async (original) => ({ ...(await original<object>()), ON_SALE: true }));
  const { PricingCards: Cards } = await import("@/components/site/pricing");
  vi.doUnmock("@/lib/pricing");
  vi.unstubAllEnvs();
  const { container } = render(<Cards />);
  expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Unlock Pro once", "Unlock Pro yearly"]);
  expect([...container.querySelectorAll("form")].map((form) => [form.getAttribute("action"), form.method, new FormData(form).get("plan")])).toEqual([
    ["/api/buy", "post", "once"],
    ["/api/buy", "post", "yearly"],
  ]);
  expect(screen.queryByText("A test. Nothing is charged.")).toBeNull();

  /* A visitor joins first. Someone who is signed in goes on. */
  const { onJoin } = await import("@/components/site/account/who");
  const asked: unknown[] = [];
  const stop = onJoin((what) => asked.push(what.wish));
  const sent = vi.fn((e: Event) => e.defaultPrevented);
  document.addEventListener("submit", (e) => (sent(e), e.preventDefault()));
  const yearly = screen.getByRole("button", { name: "Unlock Pro yearly" });
  await userEvent.click(yearly);
  expect(asked).toEqual([{ buy: "yearly", sale: true }]);
  expect(document.activeElement).toBe(yearly);
  document.cookie = "plain_account=free";
  act(() => void window.dispatchEvent(new Event("focus")));
  await userEvent.click(yearly);
  expect(asked).toHaveLength(1);
  expect(sent.mock.results.map((one) => one.value)).toEqual([true, false]);
  document.cookie = "plain_account=; Max-Age=0";
  stop();
});

test("a copy that is not the live site says that buying there is a test", async () => {
  vi.stubEnv("NEXT_PUBLIC_ACCOUNTS", "1");
  vi.stubEnv("NEXT_PUBLIC_PREVIEW", "1");
  vi.resetModules();
  vi.doMock("@/lib/pricing", async (original) => ({ ...(await original<object>()), ON_SALE: true }));
  const { PricingCards: Cards } = await import("@/components/site/pricing");
  vi.doUnmock("@/lib/pricing");
  vi.unstubAllEnvs();
  render(<Cards />);
  expect(screen.getAllByText("A test. Nothing is charged.")).toHaveLength(2);
});

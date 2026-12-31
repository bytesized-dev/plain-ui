import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { Apps, type App } from "@/components/site/sales/apps";
import { PRICE, SALE } from "@/lib/pricing";

test("the prices show every sum, and the paid ones lead to the checkout where accounts are on", async () => {
  vi.stubEnv("NEXT_PUBLIC_ACCOUNTS", "1");
  vi.resetModules();
  vi.doMock("@/lib/pricing", async (original) => ({ ...(await original<object>()), ON_SALE: true }));
  const { Price } = await import("@/components/site/landing/price");
  vi.doUnmock("@/lib/pricing");
  vi.unstubAllEnvs();
  const { container } = render(<Price />);
  const cards = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.closest("li")!.textContent);
  for (const [n, sum] of [0, SALE.price, PRICE.yearly].entries()) expect(cards[n]).toContain(`$${sum}`);
  /* Said in words only where it is so, with the sale and after it. */
  const years = (once: number) => ["one year", "two years", "three years"][[1, 2, 3].findIndex((n) => PRICE.yearly * n > once)];
  const said = screen.getAllByText(/^Paying once costs less/).map((line) => line.textContent);
  expect(said).toEqual([SALE.price, PRICE.full].map((once) => `Paying once costs less than ${years(once)} of yearly.`));
  expect([...container.querySelectorAll("form")].map((form) => [form.getAttribute("action"), form.method, new FormData(form).get("plan")])).toEqual([
    ["/api/buy", "post", "once"],
    ["/api/buy", "post", "yearly"],
  ]);
});

test("picking an app shows it in the window, and its screens under it", async () => {
  Element.prototype.scrollTo ??= () => {};
  const picture = { src: "/a.avif", width: 1440, height: 900 };
  const app = (slug: string, title: string, screens: number): App => ({ slug, title, line: "All of it.", live: "/", logo: null, screens, wide: picture, phone: picture, pages: ["/a.avif"] });
  render(<Apps apps={[app("one", "Booking app", 12), app("two", "AI assistant app", 30)]} />);
  screen.getByRole("heading", { name: "12 screens in the booking app" });
  await userEvent.click(screen.getByRole("button", { name: "AI assistant app" }));
  screen.getByRole("heading", { name: "30 screens in the AI assistant app" });
  expect(screen.getByRole("link", { name: "See all 30" }).getAttribute("href")).toBe("/products/two");
  /* A closed window is in the dock, and its icon brings it back. */
  await userEvent.click(screen.getByRole("button", { name: "Close the window" }));
  const icon = screen.getByRole("button", { name: "AI assistant app" });
  expect([icon.getAttribute("aria-pressed"), document.activeElement]).toEqual(["false", icon]);
  await userEvent.click(icon);
  expect(icon.getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: "The next app" }));
  screen.getByRole("heading", { name: "12 screens in the booking app" });
});

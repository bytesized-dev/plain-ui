import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

import { ProductList, type ListedProduct } from "@/components/site/product-list";
import { NEW_DAYS, newScript, newUntil } from "@/lib/new";
import { PRODUCT_CARDS } from "@/lib/showcase";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

const KINDS = [{ id: "money", label: "Money" }];
const SOON = Date.now() + 1e6;
const product = (title: string, kinds: string[], newUntil?: number): ListedProduct => ({ title, href: `/products/${title}`, logo: PRODUCT_CARDS[0].logo, pictures: PRODUCT_CARDS[0].pictures, pro: true, screens: 1, line: "Does a thing.", kinds, added: "2027-01-01T00:00Z", newUntil });
const old = [product("bank", ["money"]), product("chat", [])];
const names = () => screen.getAllByRole("listitem").map((item) => item.querySelector("[data-title]")?.textContent);

beforeEach(() => window.history.replaceState(null, "", "/products"));

test("the first ten products are not new", () => {
  const ten = ["ai-assistant-app", "developer-cloud", "forms-and-surveys-app", "product-analytics-app", "business-account-app", "user-accounts-app", "inspiration-gallery", "code-review-app", "clinic-notes-app", "payments-app"];
  expect(PRODUCT_CARDS.filter(({ slug, newUntil }) => newUntil && ten.includes(slug))).toEqual([]);
});

test("a product is new for 14 days after it was added", () => {
  expect(NEW_DAYS).toBe(14);
  expect(newUntil("2027-03-01T10:00Z")).toBe(Date.parse("2027-03-15T10:00Z"));
});

test("before the first paint the page hides only what is no longer new", () => {
  document.body.innerHTML = `<b data-new="1"></b><b data-new="${SOON}"></b>`;
  new Function(newScript([1, SOON]))();
  expect([...document.querySelectorAll("b")].map((one) => getComputedStyle(one).display === "none")).toEqual([true, false]);
});

test("a product whose time has passed looks like the others", () => {
  render(<ProductList products={[...old, product("shop", [], 1)]} kinds={KINDS} />);
  expect(screen.queryByText("New")).toBeNull();
  expect(names()).toEqual(["bank", "chat", "shop"]);
});

test("a new product has its badge, and there is no tab for what Newest sorts", () => {
  render(<ProductList products={[...old, product("shop", [], SOON)]} kinds={KINDS} />);
  expect(screen.getAllByText("New", { selector: ".new-badge" })).toHaveLength(1);
  expect(screen.queryByRole("button", { name: "New" })).toBeNull();
});

test("the kind and the order are read from the address", async () => {
  window.history.replaceState(null, "", "/products?for=money&sort=name");
  render(<ProductList products={old} kinds={KINDS} />);
  await screen.findByRole("button", { name: "Category: Money" });
  expect(screen.getByRole("button", { name: "Sort: A to Z" })).toBeTruthy();
  expect(names()).toEqual(["bank"]);
});

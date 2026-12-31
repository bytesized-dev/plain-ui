import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

/* The site has a changelog on staging and once there is a release. */
const at = vi.hoisted(() => ({ path: "/", changelog: true }));
vi.mock("next/navigation", () => ({ usePathname: () => at.path }));
vi.mock("@/lib/site", async (real) => ({ ...(await real<object>()), get CHANGELOG() { return at.changelog; } }));

beforeEach(() => vi.resetModules());
afterEach(cleanup);

const draw = async (path: string, changelog = true) => {
  Object.assign(at, { path, changelog });
  const [{ appNav }, { AppNavList }] = await Promise.all([import("@/lib/app-nav"), import("@/components/site/app-sidebar")]);
  render(<AppNavList nav={appNav()} />);
  return screen.getAllByRole("link");
};
const current = (links: HTMLElement[]) => links.filter((link) => link.getAttribute("aria-current") === "page").map((link) => link.textContent);
const docs = () => screen.getByRole("button", { name: "List Docs" }).getAttribute("aria-expanded");

test("the changelog is right under Pricing, once, and is the only one marked on its page", async () => {
  const links = await draw("/docs/changelog");
  const names = links.map((link) => link.textContent);
  expect(names[names.indexOf("Pricing") + 1]).toBe("Changelog");
  expect(names.filter((name) => name === "Changelog")).toHaveLength(1);
  expect(current(links)).toEqual(["Changelog"]);
  expect(docs()).toBe("false");
});

test("another page of the docs is marked under Docs", async () => {
  expect(current(await draw("/docs/theming"))).toEqual(["Theming"]);
  expect(docs()).toBe("true");
});

test("there is no link to it where the site has no changelog", async () => {
  expect((await draw("/pricing", false)).map((link) => link.textContent)).not.toContain("Changelog");
});

test("the components are in the same three groups as on their page", async () => {
  await draw("/components");
  const at = (name: RegExp) => screen.getByRole("link", { name }).getAttribute("href");
  expect(at(/^Plain UI ?\d+$/)).toBe("/components#plain-ui");
  expect(at(/^Animated ?\d+$/)).toBe("/components#animated");
  expect(at(/^From products ?\d+$/)).toBe("/components#products");
});

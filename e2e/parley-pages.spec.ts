import { readdirSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { everything, touchedProduct } from "./changed";
import { SIZES, expect, faults, pick, ready, settled, test } from "./test";

/*
 * Opens every page of the forms app with someone signed in, and scans it in Chromium. A pull request
 * does a desktop in light and a phone in dark, and the night both sizes in both modes. The pages come
 * from the folders in routes/app/parley/, so a new one can't be forgotten. A page about one thing, such as
 * one form, is found by the links on the others.
 */

/** Addresses that no page links to: what a stranger opens, or what a button leads to. */
const ALONE: Record<string, string> = {
  "/parley/[...lost]": "/parley/nowhere",
  "/parley/f/[id]/check": "/parley/f/rules/check",
  "/parley/f/[id]/report": "/parley/f/workshop/report",
  "/parley/f/[id]/translate": "/parley/f/spring/translate",
  "/parley/f/[id]/versions": "/parley/f/spring/versions",
  "/parley/invoices/[id]": "/parley/invoices/P-1042",
  "/parley/join/[code]": "/parley/join/sam",
  "/parley/page/[slug]": "/parley/page/spring",
  "/parley/report/[slug]": "/parley/report/k3v8q1zt6mwa",
  "/parley/to/[slug]": "/parley/to/spring-class",
};

/** These two are for someone without an account, or a new one. The flows open them. */
const FIRST = ["/parley/sign-in", "/parley/welcome"];

const routes = readdirSync("routes/app/parley", { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => /(^|\/)page\.tsx$/.test(file))
  .map((file) => `/parley/${file}`.replace(/\/page\.tsx$/, "").replace(/\/\([^)]*\)/g, ""))
  .filter((route) => !FIRST.includes(route))
  /* An address such as /pages/new is that page before it is the one of a page called "new". */
  .sort((a, b) => a.split("[").length - b.split("[").length);

const fits = (route: string) => new RegExp(`^${route.replace(/\[\.\.\.[^\]]+\]/g, ".+").replace(/\[[^\]]+\]/g, "[^/]+")}$`);

/** The same rules as for the screens, in open.spec.ts. One form on the website is too pale on purpose: the page shows how the app finds and fixes that. */
async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).disableRules(["label-content-name-mismatch", "target-size"]).exclude("iframe").exclude("[data-pale-example]").analyze();
  return violations.flatMap(({ id, help, nodes }) => nodes.map((node) => `${id}: ${help}. ${node.target.join(" ")}`));
}

if (touchedProduct("parley"))
  for (const [size, viewport] of Object.entries(SIZES))
    for (const mode of ["light", "dark"]) {
      if (!everything && (size === "desktop") !== (mode === "light")) continue;
      test.describe(`${size}, ${mode}`, () => {
        test.use({ viewport, hasTouch: size === "phone", contextOptions: { reducedMotion: "reduce" } });
        test("every page of the forms app", async ({ page, browserName }) => {
          test.setTimeout(routes.length * 20_000);
          await pick(page, mode);
          await page.goto("/parley/sign-in");
          await ready(page);
          await page.getByRole("textbox", { name: "Email", exact: true }).fill("jo@example.com");
          await page.getByRole("button", { name: "Continue with email", exact: true }).click();
          await page.getByRole("textbox", { name: "Password", exact: true }).fill("a long password");
          await page.getByRole("button", { name: "Log in", exact: true }).click();
          await expect(page.getByRole("heading", { level: 1, name: "Forms" })).toBeVisible();

          const fixed = new Set(routes.filter((route) => !route.includes("[")));
          const to = new Map<string, string>([...fixed].map((route) => [route, route]));
          for (const route of routes) if (ALONE[route]) to.set(route, ALONE[route]);
          /* A Map also goes through what is added on the way. */
          for (const [, path] of to)
            await test.step(path, async () => {
              await page.goto(path);
              await ready(page);
              await expect(page.getByRole("heading").first()).toBeVisible();
              /* Grey bars stand for what is still on its way. */
              await expect(page.locator("[data-slot=skeleton], [aria-busy=true]").filter({ visible: true })).toHaveCount(0);
              await settled(page);
              expect.soft(new URL(page.url()).pathname, `${path} asks to sign in`).not.toBe("/parley/sign-in");
              expect.soft(await page.evaluate(() => document.documentElement.classList.contains("dark")), `${path} is ${mode}`).toBe(mode === "dark");
              await expect.soft.poll(() => faults(page), path).toEqual([]);
              if (browserName === "chromium") expect.soft(await violations(page), path).toEqual([]);
              for (const link of await page.locator("a[href]").evaluateAll((links) => links.map((one) => (one as HTMLAnchorElement).pathname))) {
                const found = fixed.has(link) ? undefined : routes.find((route) => route.includes("[") && !to.has(route) && fits(route).test(link));
                if (found) to.set(found, link);
              }
              /* Firefox calls a font it was still loading a failed one when the page is left. */
              await page.evaluate(() => document.fonts.ready.then(() => undefined));
            });
          expect(routes.filter((route) => !to.has(route)), "Pages that no other page links to. Give them an address in ALONE").toEqual([]);
        });
      });
    }

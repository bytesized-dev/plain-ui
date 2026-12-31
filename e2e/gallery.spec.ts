import { touched } from "./changed";
import { expect, open, test } from "./test";

/* The first page of the preview app, the way a contributor uses it. */
test.skip(!touched("/"), "The change does not reach the first page");

test("someone finds a part with the keyboard, opens it and comes back to the search", async ({ page }) => {
  await open(page, "/");
  const search = page.getByRole("searchbox", { name: "Search the kit" });
  await search.focus();
  await page.keyboard.type("date picker");
  const part = page.getByRole("link", { name: "Date picker", exact: true });
  await expect(page.getByRole("link", { name: "Button", exact: true })).toHaveCount(0);
  await part.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Date picker" })).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue("date picker");
  await expect(part).toBeVisible();
  await search.focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "Button", exact: true })).toBeVisible();
});

test("an icon found by name is marked on the page of icons", async ({ page }) => {
  await open(page, "/?q=icon calendar");
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  const icon = page.locator("[data-picked]");
  await expect(icon).toContainText("Calendar");
  await expect(icon).toBeInViewport();
});

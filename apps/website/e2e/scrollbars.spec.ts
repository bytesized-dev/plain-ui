import { SIZES, expect, open, test } from "./test";

/* Chrome without a window hides scrollbars, and then nothing that makes room for one can go wrong. Here they take their room. */
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"], executablePath: process.env.E2E_CHROMIUM } });

test("in the app shell nothing moves sideways for a scrollbar", async ({ page, browserName }) => {
  await page.setViewportSize(SIZES.desktop);
  await open(page, "/screens/auth");
  /* Not by its role: behind a window it has none. */
  const main = page.locator("main").first();
  const place = async () => (await main.boundingBox())!;
  const at = await place();

  /* A window locks the page. */
  await page.getByRole("banner").getByRole("button", { name: /Search/ }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect((await place()).x).toBe(at.x);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  /* So does a thing that opens over its list. */
  await page.getByRole("link", { name: "Pill auth", exact: true }).click();
  await expect(page.getByRole("region", { name: "Pill auth" })).toBeVisible();
  expect((await place()).x).toBe(at.x);
  await page.goBack();
  await expect(page).toHaveURL(/\/screens\/auth$/);
  expect((await place()).x).toBe(at.x);

  /* A page too short to scroll keeps the same room, where there is a scrollbar at all. */
  /* The body, because Chrome counts the kept room into the width of the root on a page that does not scroll. */
  const room = () => page.evaluate(() => innerWidth - document.body.getBoundingClientRect().width);
  const kept = await room();
  if (browserName === "chromium") expect(kept).toBeGreaterThan(0);
  await page.setViewportSize({ width: SIZES.desktop.width, height: 4000 });
  await open(page, "/terms");
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  expect(await room()).toBe(kept);
});

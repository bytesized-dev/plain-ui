import { type Locator } from "@playwright/test";

import { expect, open, test } from "./test";

/** The picture as a short number, and how many different colours a row of points in it has. */
const look = (canvas: Locator) =>
  canvas.evaluate((node: HTMLCanvasElement) => {
    const { data } = node.getContext("2d")!.getImageData(0, 0, node.width, node.height);
    let sum = 0;
    const colors = new Set<number>();
    for (let n = 0; n < data.length; n += 4 * 97) {
      const color = (data[n] << 16) | (data[n + 1] << 8) | data[n + 2];
      sum = (sum * 31 + color) | 0;
      if (data[n + 3] === 255) colors.add(color);
    }
    return { sum, colors: colors.size };
  });

test("a gradient draws every surface, and moves only when asked", async ({ page }) => {
  await open(page, "/components/gradient");
  const canvas = page.locator('[data-slot="gradient"] canvas').first();
  const seen = new Set<number>();
  for (const name of ["Ribbed", "Grain", "Dither", "Clean"]) {
    await page.getByRole("radio", { name }).click();
    await expect.poll(async () => seen.has((await look(canvas)).sum)).toBe(false);
    const { sum, colors } = await look(canvas);
    expect(colors, `${name} has colours`).toBeGreaterThan(3);
    seen.add(sum);
  }

  const still = (await look(canvas)).sum;
  await page.getByRole("button", { name: "Move" }).click();
  await expect.poll(async () => (await look(canvas)).sum).not.toBe(still);
});

test("a gradient stands still with less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/components/gradient");
  const canvas = page.locator('[data-slot="gradient"] canvas').first();
  await expect.poll(async () => (await look(canvas)).colors).toBeGreaterThan(3);
  const before = (await look(canvas)).sum;
  await page.getByRole("button", { name: "Move" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  /* Enough frames for a moving one to have changed. */
  await page.evaluate(async () => {
    for (let n = 0; n < 20; n++) await new Promise(requestAnimationFrame);
  });
  expect((await look(canvas)).sum).toBe(before);
});

test("a gradient without WebGL shows its colours in CSS", async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith("webgl") ? null : (real as (...all: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof real;
  });
  await open(page, "/components/gradient");
  const box = page.locator('[data-slot="gradient"]').first();
  expect((await look(box.locator("canvas"))).colors).toBe(0);
  expect(await box.evaluate((node) => getComputedStyle(node).backgroundImage)).toContain("gradient(");
});

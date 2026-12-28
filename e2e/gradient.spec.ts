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
    /* A new surface is there once the browser has worked it out, and the last one fades away under it. */
    await expect
      .poll(async () => {
        const { sum, colors } = await look(canvas);
        return colors > 3 && !seen.has(sum) && sum === (await look(canvas)).sum;
      }, `${name} has colours`)
      .toBe(true);
    seen.add((await look(canvas)).sum);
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

/* Setting the size of a canvas empties it. When nothing is drawn before the next task, the browser has painted it empty. */
test("a gradient is never empty while its look changes, and fades into the next one", async ({ page }) => {
  await page.addInitScript(() => {
    const seen = window as unknown as { empty: number };
    seen.empty = 0;
    const blank = new WeakSet<HTMLCanvasElement>();
    const size = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "height")!;
    Object.defineProperty(HTMLCanvasElement.prototype, "height", {
      ...size,
      set(this: HTMLCanvasElement, value: number) {
        size.set!.call(this, value);
        if (!this.closest("[data-slot=gradient]")) return;
        blank.add(this);
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => blank.has(this) && seen.empty++;
        port2.postMessage(0);
      },
    });
    const put = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...all: unknown[]) {
      blank.delete(this.canvas);
      return (put as (...all: unknown[]) => void).apply(this, all);
    } as typeof put;
  });
  await open(page, "/components/gradient");
  const canvas = page.locator('[data-slot="gradient"] canvas').first();
  await expect.poll(async () => (await look(canvas)).colors).toBeGreaterThan(3);
  await page.evaluate(() => ((window as unknown as { empty: number }).empty = 0));
  for (const name of ["Grain", "Clean"]) {
    /* Seen in the page on every frame, because a slow machine asks too seldom to see a fade. It draws few of them: a cut has two pictures, so a third is one in between. */
    const between = canvas.evaluate(async (node: HTMLCanvasElement) => {
      const pictures = new Set<string>();
      const until = performance.now() + 5000;
      while (pictures.size < 3 && performance.now() < until) {
        await new Promise(requestAnimationFrame);
        pictures.add(node.getContext("2d")!.getImageData(node.width >> 1, node.height >> 1, 8, 8).data.join());
      }
      return pictures.size;
    });
    await page.getByRole("radio", { name }).click();
    expect(await between, `${name} comes through pictures in between`).toBe(3);
  }
  await page.getByRole("button", { name: "Shuffle" }).click();
  /* It comes to rest again. */
  await expect.poll(async () => (await look(canvas)).sum === (await look(canvas)).sum).toBe(true);
  expect(await page.evaluate(() => (window as unknown as { empty: number }).empty)).toBe(0);
});

test("a gradient is larger, softer or brighter when asked, and the same as before when not", async ({ context }) => {
  /* The demo has no sliders for these, so the numbers the picture is drawn with are changed on their way. */
  const sum = async (change: Record<string, number>) => {
    const page = await context.newPage();
    await page.addInitScript((to) => {
      const names = new WeakMap<WebGLUniformLocation, string>();
      const find = WebGLRenderingContext.prototype.getUniformLocation;
      WebGLRenderingContext.prototype.getUniformLocation = function (program, name) {
        const at = find.call(this, program, name);
        if (at) names.set(at, name);
        return at;
      };
      const set = WebGLRenderingContext.prototype.uniform1f;
      WebGLRenderingContext.prototype.uniform1f = function (at, value) {
        set.call(this, at, (at && to[names.get(at)!]) ?? value);
      };
    }, change);
    await open(page, "/components/gradient");
    const canvas = page.locator('[data-slot="gradient"] canvas').first();
    await expect.poll(async () => (await look(canvas)).colors).toBeGreaterThan(3);
    return (await look(canvas)).sum;
  };
  const plain = await sum({});
  expect(await sum({ zoom: 1, soft: 0.5, light: 1 })).toBe(plain);
  const others = [await sum({ zoom: 2 }), await sum({ zoom: 1, soft: 0.9 }), await sum({ soft: 0.5, light: 1.6 })];
  expect(new Set([plain, ...others]).size).toBe(4);
});

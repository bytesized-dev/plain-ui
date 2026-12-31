import type { Page } from "@playwright/test";

import { ICONS } from "../lib/icons";
import { expect, ready, test } from "./test";

type Heard = { started: number; ended: number; contexts: number; loudest: number };

/* Counts what is played, when it is over, and how many contexts there are. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    const heard = ((window as unknown as { heard: Heard }).heard = { started: 0, ended: 0, contexts: 0, loudest: 0 });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...when) {
      heard.started++;
      for (const ear of [0, 1]) for (const x of this.buffer!.getChannelData(ear)) heard.loudest = Math.max(heard.loudest, Math.abs(x));
      this.addEventListener("ended", () => heard.ended++);
      return start.apply(this, when);
    };
    window.AudioContext = new Proxy(AudioContext, {
      construct(Real, given) {
        heard.contexts++;
        return new Real(...(given as []));
      },
    });
  });
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: Heard }).heard);
const icon = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

/* The code comes a moment after the page, so the first presses may be silent. */
async function open(page: Page) {
  await page.goto("/icons?sound=on");
  await ready(page);
  await expect(async () => {
    await icon(page, "Lock").click();
    await page.waitForTimeout(100);
    expect((await heard(page)).started).toBeGreaterThan(0);
  }).toPass();
}

test("an app without the sounds is silent and loads nothing for them", async ({ page }) => {
  await listen(page);
  const scripts: string[] = [];
  page.on("response", async (response) => {
    if (response.request().resourceType() === "script") scripts.push(await response.text().catch(() => ""));
  });
  await page.goto("/icons");
  await ready(page);
  await icon(page, "Lock").click();
  await page.waitForLoadState("networkidle");
  expect(await heard(page)).toMatchObject({ started: 0, contexts: 0 });
  expect(scripts.some((code) => code.includes("outputLatency"))).toBe(false);
});

test("a click or a key plays the sound of the icon with its motion, and pointing at it does not", async ({ page }) => {
  await listen(page);
  await open(page);
  const { started } = await heard(page);
  await icon(page, "Bell").hover();
  await icon(page, "Heart").focus();
  expect((await heard(page)).started).toBe(started);
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await heard(page)).started).toBe(started + 1);
  expect(await icon(page, "Heart").locator("svg").evaluate((svg) => svg.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
  await icon(page, "Key").click();
  await expect.poll(async () => (await heard(page)).started).toBe(started + 2);
});

test("many fast presses share one context, never pile up and are all cleaned up", async ({ page }) => {
  await listen(page);
  await open(page);
  await page.evaluate(async () => {
    const buttons = ["Heart", "Bell", "Trash", "Star", "Home"].map((name) => document.querySelector<HTMLElement>(`button[aria-label="${name}"]`)!);
    for (let i = 0; i < 40; i++) {
      buttons[i % buttons.length].click();
      await new Promise((next) => setTimeout(next, 25));
    }
  });
  const during = await heard(page);
  expect(during.contexts).toBe(1);
  expect(during.started - during.ended, "Sounds at once").toBeLessThanOrEqual(6);
  expect(during.loudest).toBeGreaterThan(0.1);
  await expect.poll(async () => { const now = await heard(page); return now.started - now.ended; }).toBe(0);
});

test("every sound can be read, and starts when its icon does", async ({ page }) => {
  /* Set before the page opens, because the first sound can take long on a busy machine. */
  test.setTimeout(180_000);
  await listen(page);
  await open(page);
  /* Click each button once. Wait for the audio node itself so this also tests a cold load. */
  const files = await page.evaluate(async () => {
    const starts: { sound: string; elapsed: number; heardAt: number }[] = [];
    let pressed = 0;
    let sound = "";
    let next: () => void;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0, ...rest) {
      const elapsed = performance.now() - pressed;
      const { currentTime, outputLatency, baseLatency } = this.context as AudioContext;
      const latency = (outputLatency || baseLatency || 0) * 1000;
      const left = this.buffer!.getChannelData(0);
      const right = this.buffer!.getChannelData(1);
      const loudest = Math.max(...[left, right].map((ear) => ear.reduce((most, x) => Math.max(most, Math.abs(x)), 0)));
      const first = left.findIndex((x, i) => Math.max(Math.abs(x), Math.abs(right[i])) > loudest / 10) / this.buffer!.sampleRate;
      starts.push({ sound, elapsed, heardAt: latency + (first - offset + Math.max(0, when - currentTime)) * 1000 });
      start.call(this, when, offset, ...rest);
      next();
    };
    for (const svg of document.querySelectorAll<SVGSVGElement>("svg[data-sound]")) {
      sound = svg.dataset.sound!;
      await new Promise<void>((resolve) => {
        next = resolve;
        pressed = performance.now();
        svg.closest("button")!.click();
      });
    }
    return starts;
  });
  expect(files.length).toBe(ICONS.length);
  for (const { sound, elapsed, heardAt } of files) {
    const { at } = (await import(`../components/icons/sounds/${sound}`))[`${sound.replace(/-(.)/g, (_, letter) => letter.toUpperCase())}Sound`] as { at: number };
    /* The player can trim the time spent loading, but never more than that. */
    expect(heardAt, sound).toBeLessThan(at + 15);
    expect(heardAt + elapsed, sound).toBeGreaterThan(at - 15);
  }
});

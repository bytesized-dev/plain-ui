import type { Page } from "@playwright/test";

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
  /* An icon with no sound of its own stays quiet. */
  await icon(page, "Key").click();
  expect((await heard(page)).started).toBe(started + 1);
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
  await listen(page);
  await open(page);
  const files = await page.evaluate(() => [...document.querySelectorAll<SVGSVGElement>("svg[data-sound]")].map((svg) => [svg.dataset.sound!, svg.closest("button")!.ariaLabel!]));
  expect(files.length).toBe(18);
  /* The player reads every sound the page has, and plays the part after what the browser added in front. */
  await page.evaluate(() => {
    const starts: number[] = ((window as unknown as { starts: number[] }).starts = []);
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0, ...rest) {
      const left = this.buffer!.getChannelData(0);
      const right = this.buffer!.getChannelData(1);
      const loudest = Math.max(...[left, right].map((ear) => ear.reduce((most, x) => Math.max(most, Math.abs(x)), 0)));
      const first = left.findIndex((x, i) => Math.max(Math.abs(x), Math.abs(right[i])) > loudest / 10) / this.buffer!.sampleRate;
      const { currentTime, outputLatency = 0 } = this.context as AudioContext;
      starts.push((first - offset + Math.max(0, when - currentTime) + outputLatency) * 1000);
      return start.call(this, when, offset, ...rest);
    };
  });
  for (const [sound, label] of files) {
    const { at } = (await import(`../components/icons/sounds/${sound}`))[`${sound.replace(/-(.)/g, (_, letter) => letter.toUpperCase())}Sound`] as { at: number };
    await page.evaluate(() => ((window as unknown as { starts: number[] }).starts.length = 0));
    await icon(page, label).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length), sound).toBe(1);
    const [heardAt] = await page.evaluate(() => (window as unknown as { starts: number[] }).starts);
    /* It may run a little ahead, to make up for the time since the press. */
    expect(heardAt, sound).toBeLessThan(at + 15);
    expect(heardAt, sound).toBeGreaterThan(at - 250);
  }
});

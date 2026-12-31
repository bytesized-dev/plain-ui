import { readFileSync } from "node:fs";

import { type Page } from "@playwright/test";

import { expect, open, test } from "./test";

const stage = (page: Page) => page.locator("[data-stage]");
const words = (page: Page) => page.locator("[data-words]");
const boxOf = async (page: Page, of: string) => (await page.locator(of).boundingBox())!;

/** Presses at a place, moves by so much and lets go. */
async function drag(page: Page, [x, y]: [number, number], [dx, dy]: [number, number]) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 5 });
  await page.mouse.move(x + dx, y + dy, { steps: 5 });
  await page.mouse.up();
}

async function withWords(page: Page) {
  await open(page, "/gradients/sunrise");
  await page.getByRole("button", { name: "Text", exact: true }).click();
  await page.getByRole("button", { name: "Add text" }).click();
  await expect(words(page)).toBeVisible();
}

test("a gradient opens over the list, goes to the next one, and Back closes it", async ({ page }) => {
  await open(page, "/gradients");
  await page.getByRole("link", { name: "Sunrise" }).click();
  await expect(page).toHaveURL(/\/gradients\/sunrise$/);
  await expect(page.getByRole("region", { name: "Sunrise" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page).toHaveURL(/\/gradients\/aurora$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/gradients$/);
  await expect(stage(page)).toHaveCount(0);
});

/** What a canvas shows, small enough to compare two of any size. */
const seen = (page: Page, of: string) =>
  page.locator(of).evaluate((canvas) => {
    const small = Object.assign(document.createElement("canvas"), { width: 160, height: 100 });
    const paint = small.getContext("2d")!;
    paint.drawImage(canvas as HTMLCanvasElement, 0, 0, 160, 100);
    return [...paint.getImageData(0, 0, 160, 100).data];
  });

for (const [name, title] of [["deep-water", "Deep water"], ["orchid", "Orchid"]])
  test(`${title} is the same picture on its card and opened, however large`, async ({ page }) => {
    /* Nothing moves then. */
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/gradients");
    const card = await seen(page, `[data-item="${name}"] canvas`);
    expect(Math.max(...card)).toBeGreaterThan(0);
    await page.getByRole("link", { name: title }).click();
    const difference = async () => {
      const large = await seen(page, "[data-stage] > canvas:not([data-from-card])");
      return large.reduce((sum, value, at) => sum + Math.abs(value - card[at]), 0) / large.length;
    };
    await expect.poll(difference).toBeLessThan(6);
    const box = await boxOf(page, "[data-stage]");
    expect(Math.abs(box.width / box.height - 1.6)).toBeLessThan(0.01);
  });

test("the list can be narrowed to a kind and a price", async ({ page }) => {
  await open(page, "/gradients");
  const cards = page.locator("[data-item]");
  await expect(cards).toHaveCount(115);
  await page.getByRole("button", { name: /^Access: / }).click();
  await page.getByRole("menuitemradio", { name: "Free", exact: true }).click();
  await expect(cards).toHaveCount(8);
  await page.getByRole("button", { name: /^Kind/ }).click();
  await page.getByRole("menuitemradio", { name: "Print" }).click();
  await expect(cards).toHaveCount(4);
  await expect(page).toHaveURL(/kind=Print/);
  /* A link from before the kinds has the name of a surface. */
  await open(page, "/gradients?surface=Halftone");
  await expect(page.getByRole("button", { name: /^Kind/ })).toContainText("Print");
});

test("what someone sets is in the code they copy, and Reset takes it back", async ({ page, browserName }) => {
  await open(page, "/gradients/sunrise");
  await page.getByRole("button", { name: "Style", exact: true }).click();
  await page.getByRole("button", { name: "Dither" }).click();
  await page.getByRole("button", { name: "Orb" }).click();
  await page.getByRole("slider", { name: "Turn" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("5°", { exact: true })).toBeVisible();
  await page.getByRole("slider", { name: "Size" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("105%", { exact: true })).toBeVisible();
  await stage(page).hover();
  await page.getByRole("button", { name: /^Speed/ }).click();
  await page.getByRole("menuitemradio", { name: "2x" }).click();
  /* Only Chrome lets a test read what was copied. */
  if (browserName === "chromium") {
    await page.getByRole("button", { name: "Copy code" }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    for (const prop of ['surface="dither"', 'shape="orb"', "angle={5}", "size={1.05}", "speed={2}"]) expect(copied).toContain(prop);
  }
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("button", { name: "Horizon" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Reset" })).toHaveCount(0);
});

test("the words move, take hold in the middle, and grow from a corner and a side", async ({ page }) => {
  /* The sidebar takes its share, and the words need the room to grow without wrapping. */
  await page.setViewportSize({ width: 1544, height: 720 });
  await withWords(page);
  /* Without a graphics card, every step of a drag waits for the gradient to be drawn. It moves in the other tests. */
  await stage(page).hover({ position: { x: 20, y: 300 } });
  await page.getByRole("button", { name: "Pause" }).click();
  const room = await boxOf(page, "[data-stage]");
  const first = await boxOf(page, "[data-words]");
  /* Three pixels off the middle is near enough. */
  await drag(page, [first.x + 40, first.y + 15], [room.x + room.width / 2 - first.width / 2 - first.x + 3, 3]);
  const middle = await boxOf(page, "[data-words]");
  expect(Math.abs(middle.x + middle.width / 2 - room.x - room.width / 2)).toBeLessThan(1.5);

  const corner = await boxOf(page, '[data-handle="1,1"]');
  await drag(page, [corner.x + 12, corner.y + 12], [90, 30]);
  const larger = await boxOf(page, "[data-words]");
  expect(larger.width).toBeGreaterThan(middle.width + 60);
  expect(larger.height).toBeGreaterThan(middle.height + 5);
  expect(Math.abs(larger.x - middle.x)).toBeLessThan(2);
  expect(Math.abs(larger.y - middle.y)).toBeLessThan(2);

  const side = await boxOf(page, '[data-handle="1,0"]');
  await drag(page, [side.x + 12, side.y + 12], [-200, 0]);
  const narrower = await boxOf(page, "[data-words]");
  expect(narrower.width).toBeLessThan(larger.width - 150);
  expect(Math.abs(narrower.x - larger.x)).toBeLessThan(2);

  /* They never leave it. */
  await drag(page, [narrower.x + 40, narrower.y + 15], [2000, 2000]);
  const last = await boxOf(page, "[data-words]");
  expect(last.x + last.width).toBeLessThanOrEqual(room.x + room.width);
  expect(last.y + last.height).toBeLessThanOrEqual(room.y + room.height);
});

test("someone writes on the gradient itself, and Escape ends that and not the view", async ({ page }) => {
  await open(page, "/gradients");
  await page.getByRole("link", { name: "Sunrise" }).click();
  await page.getByRole("button", { name: "Text", exact: true }).click();
  await page.getByRole("button", { name: "Add text" }).click();
  await words(page).getByText("Your title goes here").click();
  await expect(words(page).getByRole("textbox", { name: "Title" })).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("Better mornings");
  await expect(page.getByRole("textbox", { name: "Title" }).last()).toHaveValue("Better mornings");
  await page.keyboard.press("Escape");
  await expect(words(page)).toBeFocused();
  await expect(page).toHaveURL(/\/gradients\/sunrise$/);
  /* The arrows move the words, and don't go to the next gradient. */
  const before = await boxOf(page, "[data-words]");
  await page.keyboard.press("Shift+ArrowRight");
  await expect.poll(async () => (await boxOf(page, "[data-words]")).x).toBeGreaterThan(before.x + 20);
  await expect(page).toHaveURL(/\/gradients\/sunrise$/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/gradients$/);
});

test("it is saved as a picture, with the words or without them", async ({ page }) => {
  await withWords(page);
  /* The same moment in both. */
  await stage(page).hover({ position: { x: 20, y: 300 } });
  await page.getByRole("button", { name: "Pause" }).click();
  const files: Buffer[] = [];
  for (const name of ["PNG with the text", "PNG without it"]) {
    await page.getByRole("button", { name: "Save as PNG" }).click();
    const saving = page.waitForEvent("download");
    await page.getByRole("menuitem", { name }).click();
    const file = await saving;
    expect(file.suggestedFilename()).toBe("plain-gradient-sunrise.png");
    files.push(readFileSync(await file.path()));
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
  for (const bytes of files) {
    expect(bytes.subarray(1, 4).toString()).toBe("PNG");
    expect(bytes.length).toBeGreaterThan(20_000);
  }
  expect(files[0].equals(files[1])).toBe(false);
});

test("one of Pro is a picture where the live demos are not there, with no code", async ({ page }) => {
  await open(page, "/gradients/tangerine");
  const picture = page.getByRole("img", { name: "The Tangerine gradient" });
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1600);
  await expect(page.getByText("A still picture of it.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy code" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Code", exact: true })).toHaveCount(0);
  await expect(stage(page)).toHaveCount(0);
});

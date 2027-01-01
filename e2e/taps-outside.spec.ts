import type { Page } from "@playwright/test";

import { touchedDemo } from "./changed";
import { SIZES, expect, open, settled, test } from "./test";

/*
 * A tap beside a popup closes it, and so does a tap on its button. Safari sends no click for a tap where nothing
 * listens for one, and then a popup that waits for that click stays open.
 */
const byButton = (name: string) => (page: Page) => page.getByRole("button", { name, exact: true });

const POPUPS: { name: string; opener: (page: Page) => ReturnType<Page["getByRole"]>; popup: string }[] = [
  { name: "dropdown-menu", opener: byButton("More"), popup: "[data-slot=dropdown-menu-content]" },
  { name: "context-menu", opener: (page) => page.getByText("Right click this preview"), popup: "[data-slot=context-menu-content]" },
  { name: "menubar", opener: (page) => page.getByRole("menuitem", { name: "File" }), popup: "[data-slot=menubar-content]" },
  { name: "select", opener: (page) => page.getByRole("combobox", { name: "Window" }), popup: "[data-slot=select-content]" },
  { name: "navigation-menu", opener: byButton("Library"), popup: "[data-slot=navigation-menu-viewport]" },
  { name: "popover", opener: byButton("Rename collection"), popup: "[data-slot=popover-content]" },
  { name: "dialog", opener: byButton("Rename collection"), popup: "[data-slot=dialog-content]" },
  { name: "sheet", opener: byButton("Edit page"), popup: "[data-slot=sheet-content]" },
  { name: "drawer", opener: byButton("Change the size"), popup: "[data-slot=drawer-content]" },
];

test.describe("a tap outside closes it", () => {
  test.use({ viewport: SIZES.phone, hasTouch: true });

  for (const { name, opener, popup } of POPUPS.filter((one) => touchedDemo(one.name)))
    test(name, async ({ page }) => {
      await open(page, `/demo/${name}`);
      const button = opener(page).first();
      const shown = page.locator(popup);
      const box = (await button.boundingBox())!;
      const middle = [box.x + box.width / 2, box.y + box.height / 2] as const;
      /* Something else can lie over the button by then, and a context menu opens right where the press was. */
      const covered = ["context-menu", "dialog", "sheet", "drawer"].includes(name);
      /* By place, because an open popup takes the taps of the whole page. */
      for (const [x, y] of covered ? [[6, 6]] : [[6, 6], middle]) {
        /* Playwright has no long press. */
        if (name === "context-menu") await page.mouse.click(...middle, { button: "right" });
        else await page.touchscreen.tap(...middle);
        await expect(shown).toHaveCount(1);
        await settled(page);
        await page.touchscreen.tap(x, y);
        await expect(shown).toHaveCount(0);
      }
    });
});

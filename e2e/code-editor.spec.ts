import { expect, open, test } from "./test";

/*
 * Many lines are changed by the browser's own insert, and undo is the browser's too. So this
 * has to run in a real one. A quicker way to put them in has mixed up the first lines on undo.
 */
test("each step on many lines is taken back on its own", async ({ page }) => {
  await open(page, "/components/code-editor");
  const field = page.locator("[data-slot=code-editor-input]").first();
  const lines = Array.from({ length: 14 }, (_, at) => `row ${at}`);
  await field.fill(lines.join("\n"));
  const texts = [lines.join("\n")];
  /* All but the first line. */
  const pick = () => field.evaluate((part: HTMLTextAreaElement) => part.setSelectionRange(part.value.indexOf("\n") + 1, part.value.length));
  const after = (start: string) => lines.map((line, at) => (at ? start + line : line)).join("\n");

  await field.focus();
  for (const [key, start] of [["Tab", "  "], ["Tab", "    "], ["ControlOrMeta+/", "    -- "]]) {
    await pick();
    await page.keyboard.press(key);
    await expect(field).toHaveValue(after(start));
    texts.push(after(start));
  }
  /* The lines stay picked, and what is drawn is what the field holds. */
  expect(await field.evaluate((part: HTMLTextAreaElement) => part.value.slice(part.selectionStart, part.selectionEnd))).toContain("row 13");
  await expect(page.locator("[data-slot=code-editor]").first().locator("[data-slot=code-editor-text]")).toHaveText(texts.at(-1)!.split("\n"));

  texts.pop();
  for (const text of texts.reverse()) {
    await page.keyboard.press("ControlOrMeta+z");
    await expect(field).toHaveValue(text);
  }
});

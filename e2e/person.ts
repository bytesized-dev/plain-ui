import type { Locator, Page } from "@playwright/test";

import { PEOPLE, SIZES, expect, tab, test, type Person } from "./test";

/** A person who can also pick from a menu, a list or a set of tabs, which the arrow keys move through. */
export type Someone = Person & {
  /** Picks one of the things the arrow keys move between, once the list is open or has focus. */
  choose: (option: Locator) => Promise<void>;
  /** Opens a select and picks a line of it, also when it is the browser's own select. */
  pick: (select: Locator, line: string | RegExp) => Promise<void>;
};

export type Flow = (page: Page, person: Someone, by: "keyboard" | "mouse" | "phone") => Promise<void>;

/* The arrow keys move inside these, and Tab goes in and out of them. */
const GROUP = "[role=radiogroup], [role=tablist], [role=menu], [role=menubar], [role=listbox], [role=grid], [role=toolbar], fieldset";

const own = (select: Locator) => select.evaluate((part) => part instanceof HTMLSelectElement);

/** The words of the line, in the browser's own select, where a line is not a part of the page. */
async function words(select: Locator, line: string | RegExp) {
  const lines = await select.locator("option").allTextContents();
  const found = lines.find((one) => (typeof line === "string" ? one.trim() === line : line.test(one.trim())));
  if (!found) throw new Error(`No line ${line} in ${lines.join(", ")}`);
  return found.trim();
}

/** Where the arrow keys are now: the part with focus, or the one a field points at while the focus stays in the field. */
const HERE = `(() => document.getElementById(document.activeElement.getAttribute("aria-activedescendant") ?? "") ?? document.activeElement)()`;

/** Goes to the part with the arrow keys, down or up first and then to the side, the way it is drawn. */
async function arrows(page: Page, target: Locator) {
  const look = () =>
    target.evaluate((part, here) => {
      const at = (0, eval)(here) as Element;
      const [from, to] = [at.getBoundingClientRect(), part.getBoundingClientRect()];
      const down = (to.top + to.bottom - from.top - from.bottom) / 2;
      const right = (to.left + to.right - from.left - from.right) / 2;
      const line = Math.abs(down) > Math.min(from.height, to.height) / 2;
      return { there: at === part || part.hasAttribute("data-highlighted"), key: line ? (down > 0 ? "ArrowDown" : "ArrowUp") : right > 0 ? "ArrowRight" : "ArrowLeft", spot: `${from.left} ${from.top} ${at.id} ${at.textContent}` };
    }, HERE);
  let last = "";
  for (let presses = 0; ; presses++) {
    const { there, key, spot } = await look();
    if (there) return;
    if (presses === 60) throw new Error(`The arrow keys never reached ${target}`);
    /* At the end of a line, or where that arrow does nothing, the other direction goes on. */
    const stuck = spot === last;
    last = stuck ? "" : spot;
    await page.keyboard.press(stuck ? (/Down|Up/.test(key) ? "ArrowRight" : "ArrowDown") : key);
    /* Some lists move the focus just after the key. */
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));
  }
}

const keyboard = (page: Page): Someone => ({
  ...PEOPLE.keyboard(page),
  type: async (field, text) => {
    /* A date is typed part by part, in the order of the reader's country. */
    const [, year, month, day] = text.match(/^(\d{4})-(\d\d)-(\d\d)$/) ?? [];
    const date = day && (await field.evaluate((part) => (part as HTMLInputElement).type === "date"));
    /* Safari's engine on Linux has the field and no way to type in it. A Mac and an iPhone have their own. */
    /* So is a time: "18:00" becomes 0600PM. */
    const [, hour, minute] = text.match(/^(\d\d):(\d\d)$/) ?? [];
    const time = hour && (await field.evaluate((part) => (part as HTMLInputElement).type === "time"));
    if ((date || time) && page.context().browser()!.browserType().name() === "webkit") return field.fill(text);
    await PEOPLE.keyboard(page).type(field, date ? month + day + year : time ? `${String(Number(hour) % 12 || 12).padStart(2, "0")}${minute}${Number(hour) < 12 ? "AM" : "PM"}` : text);
  },
  press: async (target, key) => {
    await expect(target).toBeVisible();
    /* One of many, such as a day: Tab goes to the one that is picked now, and the arrow keys to the rest. */
    const mate = await target.evaluateHandle((part) => {
      if ((part as HTMLElement).tabIndex >= 0) return null;
      for (let box = part.parentElement; box; box = box.parentElement) {
        const found = [...box.querySelectorAll(`${part.tagName}[tabindex="0"]`)].find((one) => one.checkVisibility());
        if (found) return found;
        /* Nobody was in this group yet, so Tab lands on the group and goes on to the one that is picked. */
        if (box.role === "radiogroup" && box.tabIndex === 0) return null;
      }
      return null;
    });
    const first = mate.asElement();
    if (!first) return PEOPLE.keyboard(page).press(target, key);
    await expect(target).toBeEnabled();
    for (let presses = 0; !(await first.evaluate((part) => part === document.activeElement)); presses++) {
      if (presses === 200) throw new Error(`Tab never reached the group of ${target}`);
      const above = await first.evaluate((part) => Boolean(document.activeElement!.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_PRECEDING));
      await tab(page, above);
    }
    await arrows(page, target);
    await page.keyboard.press(key ?? "Enter");
  },
  pick: async (select, line) => {
    if (await own(select)) {
      const wanted = await words(select, line);
      await PEOPLE.keyboard(page).type(select, wanted);
      await expect.poll(() => select.evaluate((part) => (part as HTMLSelectElement).selectedOptions[0].text.trim())).toBe(wanted);
      return;
    }
    await PEOPLE.keyboard(page).press(select);
    await keyboard(page).choose(page.getByRole("option", { name: line, exact: true }).first());
    await expect(select).toBeVisible();
  },
  choose: async (option) => {
    await expect(option).toBeVisible();
    const role = await option.evaluate((part) => part.getAttribute("role") ?? (part as HTMLInputElement).type);
    /* A menu or a list is open already. The rest are reached with Tab, up to the one that is picked now. */
    const inside = () =>
      option.evaluate((part, group) => {
        const at = document.activeElement!;
        /* A group can also hold buttons of its own, which Tab goes to one by one. */
        const alike = !/radio|tab/.test(part.getAttribute("role") ?? "") || at.getAttribute("role") === part.getAttribute("role");
        return part === at || (alike && (at.closest(group)?.contains(part) ?? false));
      }, GROUP);
    const open = () => page.evaluate(() => /combobox|option|menu/.test(document.activeElement!.getAttribute("role") ?? ""));
    if (!/option|menuitem/.test(role) || (role === "option" && !(await open()))) {
      for (let presses = 0; !(await inside()); presses++) {
        if (presses === 200) throw new Error(`Tab never reached the group of ${option}`);
        const above = await option.evaluate((part, group) => {
          const [at, whole] = [document.activeElement!, part.closest(group) ?? part];
          return Boolean(at.compareDocumentPosition(whole.contains(at) ? part : whole) & Node.DOCUMENT_POSITION_PRECEDING);
        }, GROUP);
        await tab(page, above);
      }
    }
    await arrows(page, option);
    if (role === "radio") {
      if (!(await option.isChecked())) await page.keyboard.press("Space");
      await expect(option).toBeChecked();
    } else await page.keyboard.press("Enter");
  },
});

/** A choice that is drawn by its label has a small or see-through input, and the finger lands on the label. */
async function aim(option: Locator) {
  const label = await option.evaluateHandle((part) => (part instanceof HTMLInputElement && /radio|checkbox/.test(part.type) ? (part.labels?.[0] ?? null) : null));
  await (label.asElement() ?? option).click();
}

const pointer = (page: Page): Someone => ({
  ...PEOPLE.pointer(),
  press: aim,
  choose: aim,
  pick: async (select, line) => {
    if (await own(select)) {
      await select.selectOption({ label: await words(select, line) });
      return;
    }
    await select.click();
    await page.getByRole("option", { name: line, exact: true }).first().click();
    /* The list hides the page from a screen reader until it has closed. */
    await expect(select).toBeVisible();
  },
});

const WAYS = [
  { name: "keyboard", person: keyboard, use: { viewport: SIZES.desktop } },
  { name: "mouse", person: pointer, use: { viewport: SIZES.desktop } },
  { name: "phone", person: pointer, use: { viewport: SIZES.phone, hasTouch: true } },
] as const;

/** Short names for the parts of a page, by the words a person sees or a screen reader says. */
export function on(page: Page) {
  const role = (kind: Parameters<Page["getByRole"]>[0]) => (name: string | RegExp) => page.getByRole(kind, { name, exact: true });
  return {
    button: role("button"),
    box: role("textbox"),
    radio: role("radio"),
    check: role("checkbox"),
    select: role("combobox"),
    option: role("option"),
    item: role("menuitem"),
    tab: role("tab"),
    link: role("link"),
    title: (name: string | RegExp, level?: number) => expect(page.getByRole("heading", { name, level }).first()).toBeVisible(),
    says: (words: string | RegExp) => expect(page.getByText(words).filter({ visible: true }).first()).toBeVisible(),
  };
}

/** Runs each flow by someone with only a keyboard, someone with a mouse and someone on a phone. Only if `reached`, which is what a change is about. */
export function walk(flows: Record<string, Flow>, reached = true) {
  if (!reached) return;
  for (const { name, person, use } of WAYS) {
    test.describe(name, () => {
      /* A whole flow is long by keyboard, and the samples take their time to answer: a loan is looked at for 24 seconds. */
      test.describe.configure({ timeout: 120_000 });
      test.use({ ...use, actionTimeout: 15_000 });
      for (const [title, flow] of Object.entries(flows)) test(title, ({ page }) => flow(page, person(page), name));
    });
  }
}

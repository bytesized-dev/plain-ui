import { expect, test as base, type Frame, type Locator, type Page } from "@playwright/test";

/** Desktop and phone, as wide as the ones DESIGN.md is checked at. */
export const SIZES = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 },
} as const;

/* Keeps what was pressed and where the history went, in the page, so a press that seems lost can be told from a step that came back. */
function record() {
  const trail: string[] = [];
  (window as unknown as { trail: string[] }).trail = trail;
  const add = (...what: unknown[]) => trail.push([Math.round(performance.now()), ...what].join(" "));
  for (const type of ["mousedown", "click", "submit", "focusin", "popstate", "pageshow"])
    addEventListener(type, (event) => add(type, (event.target as Element | null)?.tagName ?? "window", (event.target as Element | null)?.textContent?.slice(0, 30) ?? ""), true);
  for (const name of ["pushState", "replaceState", "go"] as const) {
    const real = History.prototype[name] as (...args: unknown[]) => void;
    History.prototype[name] = function (this: History, ...args: unknown[]) {
      add(name, JSON.stringify((args[0] as { blockFlow?: unknown } | null)?.blockFlow ?? args[0]));
      real.apply(this, args);
    };
  }
}

/** Every test fails when the page logs an error, throws, or asks our server for something that is not there. */
export const test = base.extend<{ problems: string[]; trail: void }>({
  /* Firefox on GitHub has lost a press on a sign in a few times, and never here. */
  trail: [
    async ({ page, browserName }, use, info) => {
      if (browserName !== "firefox") return use();
      await page.addInitScript(record);
      await use();
      if (info.status === info.expectedStatus) return;
      const trail = await page.evaluate(() => (window as unknown as { trail?: string[] }).trail?.slice(-60)).catch(() => undefined);
      if (trail) console.log(`What happened on ${page.url()}\n${trail.join("\n")}`);
    },
    { auto: true },
  ],
  problems: [
    async ({ page, baseURL, browserName }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => {
        /* Safari's engine reports a page Next was fetching ahead as an error when the reader leaves first. */
        if (browserName === "webkit" && /[?&]_rsc=\S+ due to access control checks\.$/.test(error.message)) return;
        problems.push(`The page threw: ${error.message}`);
      });
      page.on("console", (message) => {
        /* Firefox reports a font as failed when the reader leaves while it loads. The number means stopped by the page: a font that is missing or broken has another. */
        if (browserName === "firefox" && /downloadable font: download failed .* status=2152398850 /.test(message.text())) return;
        /*
         * Safari's engine says this when the test itself looks into a sandboxed frame or presses keys beside it, also for a
         * frame with no script at all. The frame stays closed. What shows an email checks that it holds nothing to run.
         */
        if (browserName === "webkit" && /^Blocked script execution in 'about:(srcdoc|blank)' because the document's frame is sandboxed/.test(message.text())) return;
        if (message.type() === "error") problems.push(`The console says: ${message.text()}`);
      });
      page.on("response", (response) => {
        if (response.status() >= 400 && response.url().startsWith(baseURL!)) problems.push(`${response.status()} for ${response.url()}`);
      });
      await use(problems);
      expect(problems, "Errors in the page").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/**
 * Waits until React runs the page: a click before that does nothing, on a slow
 * machine more than on a quick one. React tags a part while it still works on it,
 * so a tag is not enough: the part has to be in the tree React has finished. What
 * a part listens for on the window, such as the keys of the search, comes right
 * after that, before the next timer behind a frame. A screen in a frame starts by
 * itself, so wait for that frame too before a click in it.
 */
export async function ready(page: Page | Frame) {
  await page.waitForFunction(() => {
    type Fiber = { stateNode: unknown; child: Fiber | null; sibling: Fiber | null };
    const key = Object.keys(document).find((one) => one.startsWith("__reactContainer$"));
    if (!key) return false;
    const { current } = (document as unknown as Record<string, { stateNode: { current: Fiber } }>)[key].stateNode;
    const finished = new Set<unknown>();
    const left: Fiber[] = [current];
    for (let one = left.pop(); one; one = left.pop()) {
      finished.add(one.stateNode);
      if (one.sibling) left.push(one.sibling);
      if (one.child) left.push(one.child);
    }
    const parts = [...document.querySelectorAll("main, h1, button, input, textarea, a[href], [data-slot]")].filter((part) => part.checkVisibility() && !part.closest("[data-sonner-toaster]"));
    return parts.length > 0 && parts.every((part) => finished.has(part));
  });
  await page.evaluate(() => new Promise<void>((next) => requestAnimationFrame(() => setTimeout(next))));
}

/** Opens the page in one mode, as someone who picked it before. */
export function pick(page: Page, mode: string) {
  return page.addInitScript((look) => {
    /* The scan opens frames that have no storage. */
    if (origin !== "null") localStorage.setItem("plain-look", look);
  }, JSON.stringify({ mode, density: "comfortable" }));
}

export async function open(page: Page, path: string) {
  await page.goto(path);
  await ready(page);
}

/** Waits for what fades or slides in to be there. Loops, such as a spinner, never end and are left out. */
export async function settled(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((one) => one.playState !== "running" || one.effect?.getComputedTiming().endTime === Infinity));
}

/**
 * Tab, or Shift and Tab. A key that Playwright presses in Firefox moves the focus before
 * React has drawn what the press changed, which a real key in Firefox does not do. A group
 * the arrow keys move in steps out of the way in that moment, so it is told a little earlier.
 */
export async function tab(page: Page, back: boolean) {
  if (back && page.context().browser()!.browserType().name() === "firefox")
    await page.evaluate(() => {
      const at = document.activeElement!;
      if (at.parentElement?.closest("[tabindex='0']")) at.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }));
    });
  await page.keyboard.press(back ? "Shift+Tab" : "Tab");
}

/** A person at the page: one who only has a keyboard, or one who points at things. */
export type Person = {
  /** Presses a button, a link or a choice. */
  press: (target: Locator, key?: "Enter" | "Space") => Promise<void>;
  /** Goes to a field and types in it, over what is there. */
  type: (field: Locator, text: string) => Promise<void>;
};

export const PEOPLE = {
  keyboard: (page: Page): Person => {
    /*
     * Tab until it has focus, or Shift and Tab when it is further up the page. A part
     * that Tab never reaches fails here, and so does one that shows no focus.
     */
    async function reach(target: Locator) {
      await expect(target).toBeVisible();
      await expect(target).toBeEnabled();
      /* One question for each press, because a long way through a page takes many and each question takes time. */
      const next = () => target.evaluate((part) => (part === document.activeElement ? null : document.activeElement!.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_PRECEDING ? "Shift+Tab" : "Tab"));
      for (let presses = 0, key = await next(); key; presses++, key = await next()) {
        if (presses === 80) throw new Error(`Tab never reached ${target}`);
        await page.keyboard.press(key);
      }
      expect(await target.evaluate((part) => part.matches(":focus-visible")), `${target} shows its focus`).toBe(true);
    }
    return {
      press: async (target, key = "Enter") => {
        await reach(target);
        await page.keyboard.press(key);
      },
      type: async (field, text) => {
        await reach(field);
        await page.keyboard.press("ControlOrMeta+a");
        await page.keyboard.type(text);
      },
    };
  },
  pointer: (): Person => ({
    press: (target) => target.click(),
    type: async (field, text) => {
      await field.click();
      await field.fill(text);
    },
  }),
};

/** What is wrong with the page as it stands. */
export function faults(page: Page, path = "") {
  /* A page that is still loading shows its shell and grey bars, so one word is enough there. */
  return page.evaluate((least) => {
    const found: string[] = [];
    const wide = document.documentElement.clientWidth;

    const over = document.documentElement.scrollWidth - wide;
    if (over > 0) {
      const names = [...document.body.querySelectorAll("*")]
        .filter((part) => part.getBoundingClientRect().right > wide + 1)
        .slice(-3)
        .map((part) => `<${part.tagName.toLowerCase()} class="${part.getAttribute("class") ?? ""}">`);
      found.push(`It scrolls sideways by ${over}px. Past the edge: ${names.join(", ")}`);
    }

    let words = "";
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const text = texts.currentNode;
      const parent = text.parentElement!;
      /* The menu on a demo is not part of the screen. */
      if (!text.textContent!.trim() || parent.closest("script, style, [aria-label='Step to show'], [aria-label='View to show']")) continue;
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      const box = range.getBoundingClientRect();
      /* A page may cut off what is too wide, so nothing scrolls. Words lost that way are found here. */
      if (box.width > 0 && (box.right > wide + 1 || box.left < -1)) {
        let edge: Element | null = parent;
        while (edge && getComputedStyle(edge).overflowX === "visible") edge = edge.parentElement;
        if (edge && getComputedStyle(edge).overflowX === "clip" && edge.clientWidth === wide) found.push(`Cut off at the side: "${text.textContent!.trim().slice(0, 60)}"`);
      }
      if (box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < wide) words += text.textContent!.trim();
    }
    if (words.length < least) found.push(`It is blank. The only words in view are "${words}"`);

    for (const image of document.images) if (image.complete && image.naturalWidth === 0 && image.checkVisibility()) found.push(`A picture did not load: ${image.currentSrc.slice(0, 120)}`);
    /* A fallback is a font of the reader's own computer, which may not have it. */
    for (const font of document.fonts) if (font.status === "error" && !font.family.includes("Fallback")) found.push(`The font ${font.family} did not load`);
    return found;
  }, path.includes("loading") ? 1 : 12);
}

import { expect, test as base, type Frame, type Locator, type Page } from "@playwright/test";

/** Desktop and phone, as wide as the ones DESIGN.md is checked at. */
export const SIZES = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 390, height: 844 },
} as const;

/**
 * Turns the wheel over the page. Playwright's Safari engine drops a made-up turn on every page that has
 * `overscroll-behavior` on it, also on an empty one, so there the page hears of the turn and scrolls by as much.
 */
export const wheel = async (page: Page, y: number) => {
  if (page.context().browser()?.browserType().name() === "webkit")
    await page.evaluate((y) => {
      if (window.dispatchEvent(new WheelEvent("wheel", { deltaY: y, cancelable: true }))) scrollBy({ top: y, behavior: "instant" });
    }, y);
  else await page.mouse.wheel(0, y);
};

/** Every test fails when the page logs an error, throws, or asks our server for something that is not there. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL, browserName }, use, { tags }) => {
      const problems: string[] = [];
      /* Safari's engine on Linux draws films with the processor alone, and four tests at once then take twice as long. So there they play only in a test with the tag @films. */
      if (browserName === "webkit" && !tags.includes("@films")) await filmsStill(page);
      page.on("pageerror", (error) => {
        /* Safari's engine reports a page Next was fetching ahead as an error when the reader leaves first. */
        if (browserName === "webkit" && /[?&]_rsc=\S+ due to access control checks\.$/.test(error.message)) return;
        /* It says the same of what a page was asking for: all about a thing, its code, the drawings of icons, and the lists of the search. One that does not come is asked for again, or the view says so. */
        if (browserName === "webkit" && /\/api\/(?:(?:items|source|icons)\/\S+|library|more|docs-search|icon-shapes) due to access control checks\.$/.test(error.message)) return;
        /* And of the film of a card, which product-film.ts asks for as a whole. One that does not come leaves the still, and is asked for again when its card is next seen. */
        if (browserName === "webkit" && /\/(?:pro\/[a-z]+-loop(?:-small|-phone)?|films\/[\w-]+)\.mp4(?:\?v=\w+)? due to access control checks\.$/.test(error.message)) return;
        problems.push(`The page threw: ${error.message}`);
      });
      page.on("console", (message) => {
        /* Firefox reports a font as failed when the reader leaves while it loads. The number means stopped by the page: a font that is missing or broken has another. */
        if (browserName === "firefox" && /downloadable font: download failed .* status=2152398850 /.test(message.text())) return;
        /* It says the same of a screen that was getting ready in its frame when the reader left, and so does Safari's engine. One that does not load says so on the page. */
        if (browserName !== "chromium" && /Failed to fetch RSC payload for \S+\/view\//.test(message.text())) return;
        const missing = message.location().url;
        /* The films of the cards are on the site of Plain Pro's demos, which a test does not need. One that does not come leaves the still. */
        if (/\/films\/[\w-]+\.mp4\?v=\w+/.test(`${missing} ${message.text()}`)) return;
        if (message.type() === "error") problems.push(`The console says: ${message.text()}${missing.includes("_rsc=") ? ` ${missing}` : ""}`);
      });
      /*
       * Next asks for a page ahead in parts. When a part is not written yet, it answers 404 with
       * this header and loads the page on the click instead. A page that does not exist has none.
       */
      const early = new Set<string>();
      page.on("response", (response) => {
        if (response.status() === 404 && response.request().headers()["next-router-segment-prefetch"] && response.headers()["x-nextjs-postponed"] === "2") {
          early.add(response.url());
          return;
        }
        if (response.status() >= 400 && response.url().startsWith(baseURL!)) problems.push(`${response.status()} for ${response.url()}`);
      });
      await use(problems);
      /* Chrome also writes a line in the console, before or after the answer. */
      const real = problems.filter((problem) => ![...early].some((address) => problem.endsWith(` ${address}`)));
      expect(real, "Errors in the page").toEqual([]);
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
 * after that, before the next timer behind a frame. The bar at the top counts also where
 * it is out of sight, on the page of one thing, because the keys of the search are in it.
 * A screen in a frame starts by itself, so wait for that frame too before a click in it.
 */
export async function ready(page: Page | Frame) {
  await page.waitForFunction(() => {
    type Fiber = { stateNode: unknown; child: Fiber | null; sibling: Fiber | null };
    const key = Object.keys(document).find((one) => one.startsWith("__reactContainer$"));
    if (!key) return false;
    /* A part that the server sent later is hidden at first, and what keeps its place can be finished before it is put there. */
    if (document.querySelector('[hidden][id^="S:"], template[id^="B:"]')) return false;
    const { current } = (document as unknown as Record<string, { stateNode: { current: Fiber } }>)[key].stateNode;
    const finished = new Set<unknown>();
    const left: Fiber[] = [current];
    for (let one = left.pop(); one; one = left.pop()) {
      finished.add(one.stateNode);
      if (one.sibling) left.push(one.sibling);
      if (one.child) left.push(one.child);
    }
    const parts = [...document.querySelectorAll("main, h1, button, input, textarea, a[href], [data-slot], [data-site-bar]")].filter((part) => (part.checkVisibility() || part.matches("[data-site-bar]")) && !part.closest("[data-sonner-toaster]"));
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

/** Opens the page as someone who asked for less data, so the films of the products stay stills. For a test about something else on a page with many. */
export function filmsStill(page: Page) {
  return page.addInitScript(() => {
    /* Only the films ask for this one. `navigator.connection` would also stop pages from being fetched ahead. */
    const ask = window.matchMedia.bind(window);
    window.matchMedia = (query) => ask(query === "(prefers-reduced-data: reduce)" ? "all" : query);
  });
}

export async function open(page: Page, path: string) {
  await page.goto(path);
  await ready(page);
}

/** Waits for what fades or slides in to be there. Loops, such as a spinner, never end and are left out. */
export async function settled(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((one) => one.playState !== "running" || one.effect?.getComputedTiming().endTime === Infinity));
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

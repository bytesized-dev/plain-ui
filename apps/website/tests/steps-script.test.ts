import { expect, test, vi } from "vitest";

import { STEPS_SCRIPT } from "@/lib/steps-script";

/* A browser can go back at any moment while a page loads, which no browser test can do twice the same way. So this runs the script with a history of its own. */
const LOAD = 1000;
const step = (load: number) => ({ plainStep: { load, id: 1, by: "" } });

function page({ loaded = "/a", at = "/a", state = null as unknown, navigation = false } = {}) {
  const heard: Record<string, (event: unknown) => void> = {};
  const location = { pathname: at, reload: vi.fn() };
  const history = { state };
  const entry = { key: at };
  const nav = navigation ? { activation: { entry: { key: loaded } }, currentEntry: entry, addEventListener: (name: string, run: (event: unknown) => void) => void (heard[name] = run) } : undefined;
  const window = { navigation: nav } as { navigation: typeof nav; plainTravels?: boolean };
  const performance = { timeOrigin: LOAD, getEntriesByType: () => [{ name: `https://plainui.dev${loaded}` }] };
  new Function("window", "location", "history", "performance", "addEventListener", STEPS_SCRIPT)(window, location, history, performance, (name: string, run: (event: unknown) => void) => void (heard[name] = run));
  const stop = vi.fn();
  return {
    window,
    stop,
    loads: () => location.reload.mock.calls.length,
    press: () => heard.click({}),
    /** Goes to another entry. `quiet` is a browser that says nothing of it but to who asks its navigation. */
    go(to: string, state: unknown, quiet = false) {
      location.pathname = entry.key = to;
      history.state = state;
      if (quiet) heard.currententrychange({ navigationType: "traverse" });
      else heard.popstate({ state, stopImmediatePropagation: stop });
    },
  };
}

test("an entry from before a reload is loaded as its own page, and Next hears nothing of it", () => {
  const one = page();
  one.go("/b", step(1));
  expect(one.loads()).toBe(1);
  expect(one.stop).toHaveBeenCalledOnce();
});

test("one of this load, and one that is a page of its own, are left to the page", () => {
  const one = page();
  one.go("/b", step(LOAD));
  one.go("/c", { __NA: true });
  expect(one.loads()).toBe(0);
  expect(one.stop).not.toHaveBeenCalled();
});

test("a second press begins the load again that the first one began, whatever it leads to", () => {
  const one = page();
  one.go("/b", step(1));
  one.go("/c", { __NA: true });
  expect(one.loads()).toBe(2);
});

test.each([true, false])("a press before this ran counts too, with the navigation of the browser: %s", (navigation) => {
  expect(page({ loaded: "/a", at: "/b", state: step(1), navigation }).loads()).toBe(1);
  /* A reload of something that was open is at its own entry, and must not go on for ever. */
  expect(page({ loaded: "/b", at: "/b", state: step(1), navigation }).loads()).toBe(0);
  expect(page({ loaded: "/a", at: "/b", navigation }).loads()).toBe(0);
});

test("a press that the browser tells only its navigation counts too", () => {
  const one = page({ navigation: true });
  one.go("/b", step(1), true);
  expect(one.loads()).toBe(1);
});

test("it knows who came with Back and who pressed a link", () => {
  const one = page();
  expect(one.window.plainTravels).toBeUndefined();
  one.go("/b", null);
  expect(one.window.plainTravels).toBe(true);
  one.press();
  expect(one.window.plainTravels).toBe(false);
});

/* The site while light mode is off (lib/light-mode.ts): dark for everyone, and what was saved stays saved. */
import { beforeEach, expect, test, vi } from "vitest";

import { LOOK_KEY } from "@/lib/site-look";

vi.mock("@/lib/light-mode", () => ({ LIGHT_MODE: false }));

const SAVED = '{"mode":"light","density":"comfortable"}';

async function visit(path: string) {
  window.history.pushState(null, "", path);
  document.documentElement.className = "dark";
  vi.resetModules();
  const look = await import("@/lib/site-look");
  new Function(look.LOOK_SCRIPT)();
  return look;
}
const isDark = () => document.documentElement.classList.contains("dark");

beforeEach(() => localStorage.setItem(LOOK_KEY, SAVED));

test("a page is dark, a pick does nothing, and the saved one stays", async () => {
  const { getLook, setLook } = await visit("/docs");
  expect(isDark()).toBe(true);
  expect(getLook().mode).toBe("dark");
  setLook({ mode: "light" });
  expect(isDark()).toBe(true);
  expect(localStorage.getItem(LOOK_KEY)).toBe(SAVED);
  setLook({ density: "compact" });
  expect(JSON.parse(localStorage.getItem(LOOK_KEY)!)).toEqual({ mode: "light", density: "compact" });
});

test("a preview can still be light, and switches by itself", async () => {
  const { getLook, setLook } = await visit("/view/pill-auth-screen?mode=light");
  expect(isDark()).toBe(false);
  expect(getLook().mode).toBe("light");
  setLook({ mode: "dark" });
  expect(isDark()).toBe(true);
  expect(localStorage.getItem(LOOK_KEY)).toBe(SAVED);
  await visit("/view/pill-auth-screen");
  expect(isDark()).toBe(true);
});

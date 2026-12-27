/*
 * What a pull request opens in the browser, and in which ones. A mistake here
 * would let a broken page through without a word.
 */
import { afterEach, expect, test, vi } from "vitest";

let files: string[] = [];
vi.mock("node:child_process", async (original) => ({
  ...(await original<typeof import("node:child_process")>()),
  execFileSync: (_: string, [command]: string[]) => (command === "diff" ? files.join("\n") : ""),
}));

afterEach(() => vi.unstubAllEnvs());

async function plan(...changed: string[]) {
  files = changed;
  vi.stubEnv("E2E_STEPS", "changed");
  vi.resetModules();
  const { risks, visible } = await import("../e2e/changed");
  const { COMPONENT_PAGES, SCREEN_VIEWS, LISTS } = await import("../e2e/pages");
  const names = (list: { path: string }[]) => list.map(({ path }) => path);
  return { risks, visible, lists: names(LISTS), screens: names(SCREEN_VIEWS), components: names(COMPONENT_PAGES) };
}

test("a change nobody can see opens nothing", async () => {
  const { visible, risks } = await plan("DESIGN.md", "tests/tokens.test.ts", ".github/workflows/ci.yml", ".changes/unreleased/a.md", "README.md");
  expect(visible).toBe(false);
  expect(risks).toEqual([]);
});

test("a file in a folder nobody named is tested", async () => {
  expect((await plan("somewhere/new.ts")).visible).toBe(true);
});

test("a screen opens on every step, and nothing else opens", async () => {
  const { screens, components, risks } = await plan("components/screens/wave-auth-screen.tsx");
  expect(screens.length).toBeGreaterThan(3);
  expect(screens.every((path) => path.startsWith("/view/wave-auth-screen"))).toBe(true);
  expect([...components, ...risks]).toEqual([]);
});

test("a part under many screens opens each on its first step, and is risky", async () => {
  const { screens, components, risks } = await plan("components/ui/button.tsx");
  expect(screens.length).toBeGreaterThan(20);
  expect(new Set(screens.map((path) => path.split("?")[0])).size).toBe(screens.length);
  expect(components).toContain("/components/button");
  expect(risks).toHaveLength(1);
});

test("tokens and packages reach everything, and are risky", async () => {
  for (const file of ["registry/plain/tokens.css", "preview/app/globals.css", "pnpm-lock.yaml"]) {
    const { lists, screens, risks } = await plan(file);
    expect(lists).toContain("/icons");
    expect(screens.length).toBeGreaterThan(40);
    expect(risks).toHaveLength(1);
  }
});

test("what is around every page is risky, and one list is not", async () => {
  expect((await plan("preview/parts/look.tsx")).risks).toEqual([]);
  expect((await plan("preview/app/layout.tsx")).risks).toHaveLength(1);
  const { lists, screens, risks } = await plan("preview/app/icons/page.tsx");
  expect(lists).toEqual(["/icons"]);
  expect([...screens, ...risks]).toEqual([]);
});

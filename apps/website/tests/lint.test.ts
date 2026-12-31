/*
 * `pnpm lint` keeps what it found. These say when it has to look again, and what one worktree may take from another.
 */
import { execFileSync, spawnSync } from "node:child_process";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { afterEach, expect, test, vi } from "vitest";

import { startKept } from "../scripts/lint-kept.mjs";

const LINKS = "@next/next/no-html-link-for-pages";
type Config = { settings?: Record<string, unknown>; rules?: Record<string, unknown> }[];

const made: string[] = [];
const folder = (name = "plain-lint-") => {
  const path = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), name)));
  made.push(path);
  return path;
};
const write = (root: string, files: Record<string, string>) => {
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(dirname(join(root, name)), { recursive: true });
    fs.writeFileSync(join(root, name), text);
  }
};
afterEach(() => {
  for (const path of made.splice(0)) fs.rmSync(path, { recursive: true, force: true });
});

test("other packages empty what was kept, and a new page only what is about links", async () => {
  const configs = async (change: Partial<typeof fs>) => {
    vi.resetModules();
    vi.doMock("node:fs", () => ({ ...fs, ...change }));
    const [all, links] = (await Promise.all([import("../eslint.config.mjs"), import("../eslint.links.config.mjs")])) as { default: Config }[];
    return [all.default, links.default];
  };
  const settings = async (change: Partial<typeof fs>) => (await configs(change)).map((config) => JSON.stringify(config.map((one) => one.settings)));
  const [all, links] = await settings({});
  expect(await settings({})).toEqual([all, links]);

  const installed = await settings({ readFileSync: ((file: URL) => (String(file).includes("node_modules") ? "other packages" : fs.readFileSync(file))) as never });
  expect(installed[0]).not.toBe(all);
  expect(installed[1]).not.toBe(links);

  const page = await settings({ readdirSync: ((...from: Parameters<typeof fs.readdirSync>) => [...fs.readdirSync(...from), "new/[id]/page.tsx"]) as never });
  expect(page[0]).toBe(all);
  expect(page[1]).not.toBe(links);

  /* With the address of this folder in it, what was kept would be of no use to another worktree. */
  expect(all).not.toContain(JSON.stringify(process.cwd()).slice(1, -1));
  const rules = (await configs({}))[1].flatMap((one) => Object.keys(one.rules ?? {}));
  expect([...new Set(rules)]).toEqual([LINKS]);
  vi.doUnmock("node:fs");
}, 30_000);

test("a new worktree starts from the newest that can be read, and changes no other", () => {
  const [here, old, newer, half, pages] = [folder(), folder(), folder(), folder(), folder("plain-pages-")];
  const kept = "kept/files.json";
  const text = (root: string, about: string) => JSON.stringify([{ [join(root, "a.ts")]: about, message: `see ${join(root, "a.ts")}:1` }]);
  const age = (root: string, seconds: number, content: string) => {
    write(root, { [kept]: content });
    fs.utimesSync(join(root, kept), seconds, seconds);
  };
  age(old, 1000, text(old, "old"));
  age(newer, 2000, text(newer, "newer"));
  age(half, 3000, text(half, "half").slice(0, -9));
  age(pages, 4000, text(pages, "pages"));

  startKept(kept, here, [here, old, half, pages, newer, resolve(here, "gone")]);
  expect(fs.readFileSync(join(here, kept), "utf8")).toBe(text(here, "newer"));
  expect(fs.readdirSync(join(here, "kept"))).toEqual(["files.json"]);
  expect(fs.readFileSync(join(newer, kept), "utf8")).toBe(text(newer, "newer"));

  /* What is there already stays. */
  age(newer, 5000, text(newer, "later"));
  startKept(kept, here, [newer]);
  expect(fs.readFileSync(join(here, kept), "utf8")).toBe(text(here, "newer"));

  /* None that can be read is no error. */
  const alone = folder();
  startKept(kept, alone, [half]);
  expect(fs.readdirSync(alone)).toEqual([]);
});

test("it finds in a new worktree what ESLint finds", () => {
  const root = folder();
  const [first, second] = [join(root, "first"), join(root, "second")];
  const app = fs.existsSync("app") ? "app" : "preview/app";
  const setUp = (to: string) => {
    fs.mkdirSync(join(to, "node_modules"));
    for (const name of fs.readdirSync("node_modules")) if (name !== ".cache") fs.symlinkSync(resolve("node_modules", name), join(to, "node_modules", name), "junction");
  };
  const git = (...args: string[]) => execFileSync("git", ["-C", first, "-c", "user.name=a", "-c", "user.email=a@example.com", ...args], { stdio: "ignore" });
  const run = (at: string, ...args: string[]) => {
    const { status, stdout } = spawnSync(process.execPath, args, { cwd: at, encoding: "utf8", env: { ...process.env, CI: "" } });
    return { status, found: stdout.trim() };
  };

  write(first, {
    ".gitignore": "node_modules\n",
    [`${app}/page.tsx`]: "export default function Page() {\n  return null;\n}\n",
    "home.tsx": 'export const Home = () => <a href="/">Home</a>;\n',
    "soon.tsx": 'export const Soon = () => <a href="/soon/1">Soon</a>;\n',
    "off.tsx": `/* A full load */\nexport const Off = () => (\n  // eslint-disable-next-line ${LINKS}\n  <a href="/">Home</a>\n);\n`,
    "unneeded.tsx": `export const Unneeded = () => (\n  // eslint-disable-next-line\n  <a href="https://example.com">Away</a>\n);\n`,
    "any.ts": "export const first = (value: any) => value;\n",
    "broken.tsx": 'export const Broken = () => <a href="/">Home</b>;\n',
  });
  for (const file of ["eslint.config.mjs", "eslint.links.config.mjs", "eslint.design.mjs", "scripts/kit-files.mjs", "pnpm-lock.yaml", "scripts/lint.mjs", "scripts/lint-kept.mjs"]) write(first, { [file]: fs.readFileSync(file, "utf8") });
  git("init");
  git("add", ".");
  git("commit", "-m", "all", "--no-gpg-sign");
  setUp(first);
  expect(run(first, "scripts/lint.mjs").found).not.toContain("/soon/1/");

  git("worktree", "add", second);
  setUp(second);
  fs.renameSync(join(second, "any.ts"), join(second, "moved.ts"));
  write(second, { [`${app}/soon/[id]/page.tsx`]: "export default function Page() {\n  return null;\n}\n", "home.tsx": 'export const Home = () => <a href="/"><img src="/a.png" /></a>;\n' });
  const all = run(second, "node_modules/eslint/bin/eslint.js", ".");
  expect(all.status).toBe(1);
  expect(all.found).toContain("/soon/1/");
  expect(run(second, "scripts/lint.mjs")).toEqual(all);
  expect(run(second, "scripts/lint.mjs")).toEqual(all);
}, 90_000);

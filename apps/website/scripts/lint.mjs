/*
 * `pnpm lint`: ESLint, but it only reads what changed since the last time.
 *
 * One rule needs more than the file: a link to a page has to use Link, so a new page changes what it finds. It goes
 * on its own (eslint.links.config.mjs) over the files with an <a>, or each new page would empty all that was kept.
 *
 * A new worktree starts from what another one kept (lint-kept.mjs).
 *
 * It takes --fix and names of files. With any other option it is ESLint as it comes, which keeps nothing. So it is
 * on GitHub, where each run starts with nothing and one pass over the files is quicker than two.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { ESLint } from "eslint";

import { startKept, worktrees } from "./lint-kept.mjs";

const LINKS = "@next/next/no-html-link-for-pages";
const args = process.argv.slice(2);
const files = args.filter((arg) => arg !== "--fix");
if (process.env.CI || files.some((arg) => arg.startsWith("-")))
  process.exit(spawnSync(process.execPath, ["node_modules/eslint/bin/eslint.js", "--concurrency", "auto", ...args], { stdio: "inherit" }).status ?? 2);

const others = worktrees();
const quick = (name, options) => {
  const cacheLocation = `node_modules/.cache/eslint/${name}.json`;
  startKept(cacheLocation, process.cwd(), others);
  return new ESLint({ cache: true, cacheStrategy: "content", cacheLocation, concurrency: "auto", ...options });
};
const fix = args.includes("--fix");

const found = new Map();
for (const one of await quick("files", { overrideConfig: { rules: { [LINKS]: "off" } }, fix }).lintFiles(files.length ? files : ".")) found.set(one.filePath, one);

/*
 * A comment that turns off this rule, or every rule, may be there for a link. Only all the rules together know
 * if it is still needed. Few files have one, so those are read each time.
 */
const ABOUT_LINKS = /no-html-link-for-pages|eslint-(dis|en)able(-next-line|-line)?\s*(\*\/|--|$)/m;
const linking = [];
const commented = [];
for (const file of found.keys()) {
  const text = /\.[cm]?[jt]sx?$/.test(file) ? readFileSync(file, "utf8") : "";
  if (/<\s*(a\b|\/[*/])/.test(text)) (ABOUT_LINKS.test(text) ? commented : linking).push(file);
}
if (commented.length) for (const one of await new ESLint({ fix }).lintFiles(commented)) found.set(one.filePath, one);
if (fix) await ESLint.outputFixes([...found.values()]);

if (linking.length)
  for (const { filePath, messages } of await quick("links", { overrideConfigFile: "eslint.links.config.mjs" }).lintFiles(linking)) {
    /* Text that is no code was found above already. */
    const links = messages.filter((message) => message.ruleId === LINKS);
    if (!links.length) continue;
    const one = found.get(filePath);
    one.messages = [...one.messages, ...links].sort((a, b) => a.line - b.line || a.column - b.column);
    for (const link of links) one[link.severity === 2 ? "errorCount" : "warningCount"]++;
  }

const results = [...found.values()];
const text = await (await new ESLint().loadFormatter("stylish")).format(results);
if (text) console.log(text);
process.exitCode = results.some((one) => one.errorCount) ? 1 : 0;

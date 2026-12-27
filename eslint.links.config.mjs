import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";

import { defineConfig } from "eslint/config";

import config from "./eslint.config.mjs";

/*
 * eslint.config.mjs with one rule left, for scripts/lint.mjs. What the rule finds depends on the files in preview/app/, so
 * their names are part of the config here, and a change to them empties what was kept.
 */
const LINKS = "@next/next/no-html-link-for-pages";
const pages = createHash("sha256");
for (const file of readdirSync(new URL("preview/app", import.meta.url), { recursive: true, encoding: "utf8" }).sort()) if (/\.[jt]sx?$/.test(file)) pages.update(`${file}\n`);

const links = config.map(({ rules, ...rest }) => (rules ? { ...rest, rules: LINKS in rules ? { [LINKS]: rules[LINKS] } : {} } : rest));

export default defineConfig([...links, { settings: { "plain/pages": pages.digest("hex") } }]);

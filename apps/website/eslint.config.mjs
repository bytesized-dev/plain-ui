import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

import design from "./eslint.design.mjs";

/*
 * `pnpm lint` (scripts/lint.mjs) keeps what it found and reads a file again when the file or this config changed.
 * The installed packages change what it finds too, and not every plugin says its version. So they are part of the
 * config here, and a change to them empties what was kept.
 */
const packages = createHash("sha256");
for (const lockfile of ["pnpm-lock.yaml", "node_modules/.pnpm/lock.yaml"]) packages.update(readFileSync(new URL(lockfile, import.meta.url)));

/*
 * Without the resolvers of `import`, which have the address of this folder in them, so that another worktree can use what
 * was kept here. The one `import` rule that is on, no-anonymous-default-export, looks nothing up.
 */
const next = nextVitals.map(({ settings, ...rest }) => (settings ? { ...rest, settings: { ...settings, "import/resolver": {} } } : rest));

const eslintConfig = defineConfig([
  ...next,
  ...nextTs,
  ...design,
  { settings: { "plain/packages": packages.digest("hex") } },
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // What the Cloudflare build and wrangler write.
    ".cloudflare/**",
    ".wrangler/**",
  ]),
]);

export default eslintConfig;

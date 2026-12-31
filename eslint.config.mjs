import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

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

export default defineConfig([
  ...next,
  ...nextTs,
  { settings: { next: { rootDir: "preview" }, "plain/packages": packages.digest("hex") } },
  globalIgnores([
    // The website has rules of its own.
    "apps/**","**/.next/**", "**/next-env.d.ts"]),
]);

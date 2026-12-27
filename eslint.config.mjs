import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * `pnpm lint` keeps what it found and reads a file again when the file or this config changed. The
 * installed packages change what it finds too, so they are part of the config here.
 */
const packages = createHash("sha256").update(readFileSync(new URL("pnpm-lock.yaml", import.meta.url))).digest("hex");

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { settings: { next: { rootDir: "preview" }, "plain/packages": packages } },
  globalIgnores(["**/.next/**", "**/next-env.d.ts"]),
]);

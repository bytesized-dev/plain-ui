/* next.config.ts turns off the type check of Next, so the build has to run ours. */
import { readFileSync } from "node:fs";

import { afterEach, expect, test, vi } from "vitest";

import nextConfig from "@/next.config";

afterEach(() => {
  vi.doUnmock("node:os");
  vi.resetModules();
});

const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));

test("nothing is built without a look at the types, on GitHub, Vercel or here", () => {
  expect(nextConfig.typescript?.ignoreBuildErrors).toBe(true);
  expect(scripts.build).toContain("pnpm typecheck && next build");
  /* By its path, because both versions of TypeScript have a command called tsc. */
  expect(scripts.typecheck).toBe("next typegen && node node_modules/typescript-7/bin/tsc --noEmit -p . --tsBuildInfoFile .next/cache/.tsbuildinfo");
  expect(scripts.check).toMatch(/pnpm typecheck .*pnpm build/);
  expect(readFileSync("../../.github/workflows/ci.yml", "utf8")).toContain("- run: pnpm typecheck");
});

test("a build never starts from the cache of another worktree", () => {
  expect(process.env.NODE_ENV).not.toBe("development");
  expect(nextConfig.experimental?.turbopackSeedCacheFromWorktree).toBe(false);
});

test("a build makes more pages at once than there are cores, and never so many that Vercel runs out of memory", async () => {
  const workers = async (cores: number) => {
    vi.resetModules();
    vi.doMock("node:os", () => ({ availableParallelism: () => cores }));
    return (await import("@/next.config")).default.experimental?.cpus;
  };
  expect(await workers(1)).toBe(2);
  expect(await workers(2)).toBe(4);
  expect(await workers(4)).toBe(8);
  expect(await workers(8)).toBe(8);
  expect(await workers(16)).toBe(15);
});

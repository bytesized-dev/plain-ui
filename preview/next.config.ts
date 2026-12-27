import { join } from "node:path";

import type { NextConfig } from "next";

/* A small app to try each part of the kit in. It is not the website and is never deployed. */
const nextConfig: NextConfig = {
  /* `pnpm build` runs `pnpm typecheck` first, which takes seconds. */
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: join(import.meta.dirname, ".."),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;

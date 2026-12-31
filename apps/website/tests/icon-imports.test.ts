/* What a page imports is compiled with it, and the drawings are more than a thousand files. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { expect, test } from "vitest";

/** Every file of ours that a file brings with it, by static imports. Types bring nothing. */
function brings(file: string, seen = new Set<string>()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  if (!/\.tsx?$/.test(file)) return seen;
  for (const [, from] of readFileSync(file, "utf8").matchAll(/^(?:import|export)\s(?!type\s)(?:[^"';]*\sfrom\s)?"([^"]+)"/gm)) {
    const path = from.startsWith("@/") ? from.slice(2) : from.startsWith(".") ? join(dirname(file), from) : undefined;
    const real = path && [path, `${path}.ts`, `${path}.tsx`, `${path}/index.ts`, `${path}/index.tsx`].find((one) => /\.\w+$/.test(one) && existsSync(one));
    if (real) brings(real, seen);
  }
  return seen;
}

test("only what shows every icon brings the drawing of every icon", () => {
  const all = "components/docs/icon-drawings.ts";
  /* So the test would notice. */
  expect([...brings("lib/icon-shapes.ts")]).toContain(all);
  expect([...brings("lib/icon-markdown.ts")]).toContain(all);
  for (const file of ["lib/library.ts", "lib/agent.ts", "app/(site)/page.tsx", "app/(app)/(library)/components/[name]/page.tsx", "app/(app)/(library)/screens/[name]/page.tsx"]) expect([...brings(file)], file).not.toContain(all);
});

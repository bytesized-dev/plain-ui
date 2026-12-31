import { expect, test } from "vitest";

import { hasCard, timeCard } from "@/components/site/landing/too-slow";

const RENDERER = 0x1f01, REAL = 0x9246;
const gl = (shown: string, real?: string) =>
  ({ RENDERER, getParameter: (what: number) => (what === REAL ? real : shown), getExtension: () => (real ? { UNMASKED_RENDERER_WEBGL: REAL } : null) }) as unknown as WebGLRenderingContext;

test("knows when no graphics card draws the lights", () => {
  expect(hasCard(gl("WebKit WebGL", "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)"))).toBe(false);
  expect(hasCard(gl("llvmpipe, or similar"))).toBe(false);
  expect(hasCard(gl("WebKit WebGL", "ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)"))).toBe(false);
});

test("a real card, or one that nobody can name, moves them", () => {
  expect(hasCard(gl("WebKit WebGL", "ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)"))).toBe(true);
  expect(hasCard(gl("Apple GPU"))).toBe(true);
  expect(hasCard(gl("WebKit WebGL"))).toBe(true);
});

test("tells it from the time where the browser gives no name, and only from three slow pictures in a row", () => {
  const context = { readPixels: () => {} } as unknown as WebGLRenderingContext;
  let clock = 0;
  const run = (times: number[]) => {
    const timed = timeCard(context, () => clock);
    return times.map((ms) => timed(() => void (clock += ms)));
  };
  /* One slow start is how each page begins. After six it doesn't look any more. */
  expect(run([300, 200, 8, 90, 90, 8, 200, 200, 200])).not.toContain(true);
  expect(hasCard(gl("Apple GPU"))).toBe(true);
  expect(run([200, 200, 200])).toEqual([false, false, true]);
  expect(hasCard(gl("Apple GPU"))).toBe(false);
});

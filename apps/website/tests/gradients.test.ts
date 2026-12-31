import { readFileSync, readdirSync, statSync } from "node:fs";

import { expect, test } from "vitest";

import { FREE_GRADIENTS, GRADIENTS, GRADIENT_KINDS, PRO_GRADIENTS, PRO_SURFACES, SURFACES, TEXT, gradientCode, gradientPrompt, textColor } from "@/lib/gradients";

test("a gradient of Pro is here by its name, its surface and a picture, and by nothing else", () => {
  expect(PRO_GRADIENTS.length).toBeGreaterThan(0);
  for (const one of PRO_GRADIENTS) expect(Object.keys(one).sort()).toEqual(["name", "surface", "title"]);
  expect(readdirSync("public/pro/gradients").sort()).toEqual(PRO_GRADIENTS.flatMap(({ name }) => [`${name}.avif`, `${name}-large.avif`]).sort());
  for (const { name } of PRO_GRADIENTS) {
    const file = `public/pro/gradients/${name}.avif`;
    expect(readFileSync(file).subarray(4, 12).toString()).toBe("ftypavif");
    expect(statSync(file).size, name).toBeLessThan(200_000);
  }
  /* A free surface never becomes Pro, and the code of one of Pro is never in the free component. */
  const free = readFileSync("components/ui/gradient.tsx", "utf8");
  for (const surface of PRO_SURFACES) {
    expect(SURFACES.map(({ id }) => id as string)).not.toContain(surface);
    expect(free).not.toMatch(new RegExp(`^  ${surface}: `, "m"));
  }
});

test("the code of a look has all that makes it, and only what it needs", () => {
  const { look } = FREE_GRADIENTS[0];
  const still = gradientCode(look, 0);
  expect(still).toContain('surface="ribbed"');
  expect(still).toContain(`colors={["${look.colors.join('", "')}"]}`);
  expect(still).not.toMatch(/speed|angle/);
  expect(gradientCode({ ...look, angle: 90 }, 1)).toMatch(/angle=\{90\}\n {2}speed=\{1\}/);
  expect(gradientCode({ ...look, surface: "clean" }, 0)).not.toContain("texture");
  expect(gradientCode({ ...look, size: 1, softness: 0.5, brightness: 1 }, 0)).toBe(still);
  expect(gradientCode({ ...look, size: 1.5, softness: 0.8, brightness: 1.2 }, 0)).toMatch(/size=\{1.5\}\n {2}softness=\{0.8\}\n {2}brightness=\{1.2\}/);
  expect(gradientPrompt(look, 1, "npx add")).toContain("sets speed to 0");
});

test("the words are in the code where they were put, and what would break it is written as text", () => {
  const { look } = FREE_GRADIENTS[0];
  const code = gradientCode(look, 0, { ...TEXT, title: "Notes & {plans}", text: "", x: 80, y: 10 });
  expect(code).toContain('left: "80%", top: "10%"');
  expect(code).toContain('translate: "-80% -10%"');
  expect(code).toContain('{"Notes & {plans}"}');
  expect(code).not.toContain("<p");
  expect(code).toContain("@container");
  expect(code.trim().endsWith("</Gradient>")).toBe(true);
});

test("words read on their background", () => {
  const dark = FREE_GRADIENTS.find(({ name }) => name === "sunrise")!.look;
  const light = FREE_GRADIENTS.find(({ name }) => name === "paper")!.look;
  expect(textColor(TEXT, dark)).toBe("#ffffff");
  expect(textColor(TEXT, light)).toBe("#000000");
  expect(textColor({ ...TEXT, color: "#123456" }, dark)).toBe("#123456");
  const calm = gradientCode(dark, 0, TEXT);
  expect(calm).toContain(`color-mix(in srgb, ${dark.colors[0]} 82%, transparent)`);
  expect(gradientCode(dark, 0, { ...TEXT, calm: false })).not.toContain("color-mix");
});

test("every gradient has a name of its own", () => {
  expect(new Set(GRADIENTS.map(({ name }) => name)).size).toBe(GRADIENTS.length);
});

test("each gradient has a kind, and no two of one surface of Pro stand side by side", () => {
  for (const { name, kind } of GRADIENTS) expect(GRADIENT_KINDS, name).toContain(kind);
  const pro = GRADIENTS.filter((one) => one.pro);
  for (let at = 1; at < pro.length; at++) expect(pro[at].surface, pro[at].name).not.toBe(pro[at - 1].surface);
});

test("the code says how wide a surface with a size in pixels was drawn, so it looks the same in an app", () => {
  expect(gradientCode(FREE_GRADIENTS[0].look, 0)).toContain("drawnAt={400}");
  expect(gradientCode({ ...FREE_GRADIENTS[0].look, surface: "clean" }, 0)).not.toContain("drawnAt");
});

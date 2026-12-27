/* Every icon: its drawing in each style, its stone and its motion. */
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { drawingOf } from "@/docs/icon-outlines";
import { iconSvg } from "@/lib/icon-svg";
import { ICONS, ICON_STYLES } from "@/lib/icons";

test("every icon has a drawing of its own in every style, and a file for each", () => {
  for (const { name } of ICONS) {
    const files = ICON_STYLES.map((style) => iconSvg(name, style.id));
    for (const svg of files) expect(svg, name).toMatch(/^<svg [^>]*viewBox="0 0 16 16"[^>]*>[\s\S]*<(path|circle|rect|line|g)\b[\s\S]*<\/svg>\s*$/);
    expect(new Set(files).size, name).toBe(files.length);
  }
});

test("every icon marks its stone, moves only parts it has, and is soon at rest again", () => {
  for (const { name } of ICONS) {
    const { drawing, motion } = drawingOf(name);
    expect(drawing.some((shape) => shape.stone), `${name} has no stone`).toBe(true);
    const parts = new Set(drawing.map((shape) => shape.part));
    for (const [part, moves] of Object.entries(motion)) {
      expect(parts, `${name} moves ${part}`).toContain(part);
      for (const { to, frames, draw, duration = 500, delay = 0, lag = 0 } of [moves].flat()) {
        expect(duration + delay + lag, `${name} ${part}`).toBeLessThanOrEqual(1250);
        expect(to ?? draw ?? frames, `${name} ${part} has a move that does nothing`).toBeTruthy();
      }
    }
  }
});

test("the file icons take their values from is not a client one, or an icon loses its moves on the server", () => {
  expect(readFileSync("components/icons/icon.tsx", "utf8")).not.toMatch(/^["']use client["']/m);
});


// @vitest-environment node
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import type { IconMove } from "@/components/icons/icon";
import { valueAt } from "@/components/icons/icon-motion";
import { SOUNDS } from "@/components/icons/icon-player";
import { SCORES } from "@/components/icons/icon-scores";
import { drawingOf } from "@/docs/icon-outlines";
import { ICONS, type IconName } from "@/lib/icons";

/* The name of a sound is the name of its icon, but for these two. */
const ICON_OF: Record<string, string> = { unlock: "lock-open", error: "circle-alert" };
const iconOf = (name: string) => (ICON_OF[name] ?? name) as IconName;
const cues = (name: string) => SCORES[name].map(({ sound }) => sound);
const rates = (name: string) => SCORES[name].map(({ rate = 1 }) => rate);

/** When a part turns round, and when it is fastest, in milliseconds. A line that is drawn is heard as it appears. */
function moments({ curve = "act", duration = 500, delay = 0, lag = 0, draw, to, frames }: IconMove): [from: number, to: number][] {
  if (draw) return [[delay + 0.3 * duration, delay + 0.7 * duration]];
  /* Something that flies is gone in the middle, and home again after it. */
  if (frames) return [[delay + 0.45 * duration, delay + 0.75 * duration]];
  if (!to || lag) return [];
  const step = 5;
  const path = Array.from({ length: Math.ceil(duration / step) + 1 }, (_, at) => valueAt(curve, (at * step) / duration));
  const speed = path.slice(1).map((value, at) => value - path[at]);
  /* Something that goes round clicks at every quarter. */
  const quarters = curve === "turn" && to.rotate ? [0.25, 0.5, 0.75, 1].map((part) => delay + path.findIndex((value) => value >= part) * step) : [];
  const turning = speed.flatMap((now, at): [number, number][] => {
    const before = speed[at - 1] ?? 0;
    const after = speed[at + 1] ?? 0;
    const turns = now * after <= 0 && now !== after;
    const fastest = Math.abs(now) >= Math.abs(before) && Math.abs(now) > Math.abs(after);
    const time = delay + (at + 1) * step;
    return turns || fastest ? [[time, time]] : [];
  });
  return [...turning, ...quarters.map((time): [number, number] => [time, time])];
}

test.each(Object.keys(SCORES))("%s is heard when it is seen", (name) => {
  const { motion } = drawingOf(iconOf(name));
  const seen = Object.values(motion).flatMap((moves) => [moves].flat().flatMap((move) => moments(move as IconMove)));
  for (const { sound, at } of SCORES[name]) {
    expect(Object.keys(SOUNDS)).toContain(sound);
    const off = Math.min(...seen.map(([from, to]) => Math.max(from - at, at - to, 0)));
    expect(off, `${sound} at ${at}`).toBeLessThanOrEqual(35);
  }
});

test("every score belongs to an icon, and every recording is used", () => {
  const names = ICONS.map(({ name }) => name as string);
  expect(Object.keys(SCORES).filter((name) => !names.includes(iconOf(name)))).toEqual([]);
  const used = new Set(Object.values(SCORES).flatMap((score) => score.map(({ sound }) => sound)));
  expect([...used].sort()).toEqual(Object.keys(SOUNDS).sort());
});

test("one drawing turned another way is one sound", () => {
  for (const family of [["arrow-left", "arrow-right", "arrow-up", "arrow-down", "arrow-up-right", "arrow-down-right"], ["chevron-left", "chevron-right", "chevron-up", "chevron-down"], ["rotate-cw", "rotate-ccw"], ["plus", "x"], ["skip-back", "skip-forward"]])
    for (const name of family) expect(cues(name), name).toEqual(cues(family[0]));
  expect(rates("arrow-left")).toEqual(rates("arrow-right"));
  expect(rates("arrow-up")[0]).toBeGreaterThan(rates("arrow-left")[0]);
  expect(rates("arrow-down")[0]).toBeLessThan(rates("arrow-left")[0]);
});

test("two ticks are the same tick twice", () => {
  expect(cues("check-check")).toEqual([...cues("check"), ...cues("check")]);
});

test("every icon has a score that fits its motion", () => {
  const used = ICONS.flatMap(({ name }) => readFileSync(`components/icons/${name}.tsx`, "utf8").match(/data-sound="([^"]+)"/)?.[1] ?? []);
  expect(used.sort()).toEqual(Object.keys(SCORES).sort());
  expect(used).toHaveLength(ICONS.length);
  for (const [name, score] of Object.entries(SCORES)) {
    expect(score.length, name).toBeGreaterThan(0);
    /* Later than this and it no longer belongs to the press. */
    for (const { at } of score) expect(at, name).toBeLessThan(1000);
  }
});

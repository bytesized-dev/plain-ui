// @vitest-environment node
import { expect, test } from "vitest";

import type { IconMove } from "@/components/icons/icon";
import { valueAt } from "@/components/icons/icon-motion";
import { RECORDINGS } from "@/components/icons/icon-player";
import { SCORES } from "@/components/icons/icon-scores";
import { drawingOf } from "@/docs/icon-outlines";
import { ICONS, type IconName } from "@/lib/icons";

/* The name of a sound is the name of its icon, but for this one. */
const iconOf = (name: string) => (name === "unlock" ? "lock-open" : name) as IconName;
const cues = (name: string) => SCORES[name].map(({ sound, gain = 1 }) => `${sound} ${gain.toFixed(2)}`);
const rates = (name: string) => SCORES[name].map(({ rate = 1 }) => rate);

/** When a part turns round, and when it is fastest, in milliseconds. A line that is drawn is heard as it appears. */
function moments({ curve = "act", duration = 500, delay = 0, lag = 0, draw, to }: IconMove): [from: number, to: number][] {
  if (draw) return [[delay + 0.3 * duration, delay + 0.7 * duration]];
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
    expect(Object.keys(RECORDINGS)).toContain(sound);
    const off = Math.min(...seen.map(([from, to]) => Math.max(from - at, at - to, 0)));
    expect(off, `${sound} at ${at}`).toBeLessThanOrEqual(35);
  }
});

test("every score belongs to an icon, and every recording is used", () => {
  const names = ICONS.map(({ name }) => name as string);
  expect(Object.keys(SCORES).filter((name) => !names.includes(iconOf(name)))).toEqual([]);
  const used = new Set(Object.values(SCORES).flatMap((score) => score.map(({ sound }) => sound)));
  expect([...used].sort()).toEqual(Object.keys(RECORDINGS).sort());
});

test("one drawing turned another way is one sound", () => {
  for (const family of [["arrow-left", "arrow-right", "arrow-up", "arrow-down", "arrow-up-right", "arrow-down-right"], ["chevron-left", "chevron-right", "chevron-up", "chevron-down"], ["rotate-cw", "rotate-ccw"], ["plus", "x"], ["skip-back", "skip-forward"]])
    for (const name of family) expect(cues(name), name).toEqual(cues(family[0]));
  expect(rates("arrow-left")).toEqual(rates("arrow-right"));
  expect(rates("arrow-up")[0]).toBeGreaterThan(rates("arrow-left")[0]);
  expect(rates("arrow-down")[0]).toBeLessThan(rates("arrow-left")[0]);
});

test("two ticks are the same tick twice", () => {
  expect(SCORES["check-check"]).toEqual([...SCORES.check, ...SCORES.check.map((cue) => ({ ...cue, at: cue.at + 240 }))]);
});

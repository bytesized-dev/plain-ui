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

/* Where a sound goes: the last place of what is heard most. */
const goesTo = (name: string) => [...SCORES[name]].sort((a, b) => (b.gain ?? 1) - (a.gain ?? 1))[0];

test("what points left is heard on the left, and what points right on the right", () => {
  const names = Object.keys(SCORES).filter((name) => /^(arrow|chevron|chevrons)-(left|right)$/.test(name));
  expect(names).toHaveLength(6);
  for (const name of [...names, "undo", "redo", "skip-back", "skip-forward"]) {
    const { from = 0, pan = 0 } = goesTo(name);
    const side = /left|undo|back/.test(name) ? -1 : 1;
    expect(pan * side, name).toBeGreaterThanOrEqual(0.3);
    /* It travels there. */
    expect((pan - from) * side, name).toBeGreaterThan(0);
  }
});

test("what goes up is light, and what goes down is heavy", () => {
  for (const kind of ["arrow", "chevron"]) {
    expect(goesTo(`${kind}-up`).weight ?? 0, kind).toBeLessThan(0);
    expect(goesTo(`${kind}-down`).weight ?? 0, kind).toBeGreaterThan(0);
  }
});

test("no two icons sound the same", () => {
  /* Louder or softer is not another sound. */
  const sounds = Object.values(SCORES).map((score) => JSON.stringify(score.map(({ sound, rate, pan, from, weight }) => [sound, rate, pan, from, weight])));
  const twice = Object.keys(SCORES).filter((_, at) => sounds.indexOf(sounds[at]) !== at);
  expect(twice).toEqual([]);
});

test("every place and weight is one the player knows", () => {
  for (const [name, score] of Object.entries(SCORES))
    for (const { pan = 0, from = 0, weight = 0 } of score) for (const value of [pan, from, weight]) expect(Math.abs(value), name).toBeLessThanOrEqual(1);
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

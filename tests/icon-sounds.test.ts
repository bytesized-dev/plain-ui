/* The sounds of the icons as files: every name is there, and every file is an MP3 of a sensible size. They are heard in e2e/icon-sounds.spec.ts. */
import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { SOUNDS, hush, play, prepare, setVolume } from "@/components/icons/icon-player";
import { ICONS } from "@/lib/icons";
import registry from "@/registry.json";

test("every icon has its own sound", () => {
  const used = ICONS.flatMap(({ name }) => readFileSync(`components/icons/${name}.tsx`, "utf8").match(/data-sound="([^"]+)"/)?.[1] ?? []);
  expect(used).toHaveLength(ICONS.length);
  const clips = used.map((name) => readFileSync(`components/icons/sounds/${name}.ts`, "utf8").match(/mp3: "([^"]+)"/)?.[1]);
  expect(clips).not.toContain(undefined);
  expect(new Set(clips).size).toBe(ICONS.length);
  expect(used.sort()).toEqual(Object.keys(SOUNDS).sort());
});

test.each(Object.keys(SOUNDS))("%s is an MP3 that installs", async (name) => {
  const { at, mp3 } = await SOUNDS[name]();
  const bytes = Buffer.from(mp3, "base64");
  /* The first bits of every frame of an MP3. */
  expect([bytes[0], bytes[1] & 0xe0]).toEqual([0xff, 0xe0]);
  expect(bytes.length).toBeLessThan(20_000);
  /* Later than this and it no longer belongs to the press. */
  expect(at).toBeGreaterThan(0);
  expect(at).toBeLessThan(700);
  const files = registry.items.find((item) => item.name === "sounds")?.files.map((file) => file.path);
  expect(files).toContain(`components/icons/sounds/${name}.ts`);
  expect(files).toContain("components/icons/sounds/LICENSE.ts");
});

test("on a server there is no sound, and asking for one does no harm", async () => {
  setVolume(0.5);
  hush();
  expect(prepare("heart")).toBeUndefined();
  expect(await play("heart")).toBe(false);
});

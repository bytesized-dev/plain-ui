/* The sounds of the icons as files: every name is there, and every file is an MP3 of a sensible size. They are heard in e2e/icon-sounds.spec.ts. */
import { readdirSync } from "node:fs";

import { expect, test } from "vitest";

import { SOUNDS, hush, play, prepare, setVolume } from "@/components/icons/icon-player";
import { SCORES } from "@/components/icons/icon-scores";
import { LICENSE } from "@/components/icons/sounds/LICENSE";
import registry from "@/registry.json";

/* The sounds that were a file for each icon. Their names now stand for a recording that is shared. */
const OLD_NAMES = readdirSync("components/icons/sounds").map((file) => file.replace(/\.ts$/, "")).filter((name) => name !== "LICENSE" && !(name in SOUNDS));
const files = registry.items.find((item) => item.name === "sounds")?.files.map((file) => file.path);

test.each(Object.keys(SOUNDS))("%s is an MP3 that installs", async (name) => {
  const { at, hit = at, mp3 } = await SOUNDS[name]();
  const bytes = Buffer.from(mp3, "base64");
  /* The first bits of every frame of an MP3. */
  expect([bytes[0], bytes[1] & 0xe0]).toEqual([0xff, 0xe0]);
  expect(bytes.length).toBeLessThan(20_000);
  expect(at).toBeGreaterThan(0);
  expect(hit).toBeGreaterThanOrEqual(at);
  expect(files).toContain(`components/icons/sounds/${name}.ts`);
  /* Everyone who made one is named. */
  expect(LICENSE).toMatch(new RegExp(`^- ${name}: .+ by .+ \\(CC0 1\\.0\\), <https://`, "m"));
});

test("an install brings the player, the scores and the license, and no recording that is gone", () => {
  for (const file of ["icon-player.ts", "icon-scores.ts", "sounds/LICENSE.ts"]) expect(files).toContain(`components/icons/${file}`);
  expect(files?.filter((path) => path.includes("/sounds/")).sort()).toEqual([...Object.keys(SOUNDS), ...OLD_NAMES, "LICENSE"].map((name) => `components/icons/sounds/${name}.ts`).sort());
});

test("every sound that had a file of its own can still be imported, and is a recording of its icon", async () => {
  /* Version 1 came with a name for each of the 300 icons. A name can only go in a new major version. */
  expect(OLD_NAMES.filter((name) => name in SCORES)).toHaveLength(300);
  /* A recording that no icon plays any more. */
  expect(OLD_NAMES.filter((name) => !(name in SCORES))).toEqual(["rocket-launch"]);
  for (const name of OLD_NAMES) {
    const old = (await import(`../components/icons/sounds/${name}.ts`))[`${name.replace(/-(.)/g, (_, letter) => letter.toUpperCase())}Sound`];
    const played = await Promise.all((SCORES[name] ?? SCORES.rocket).map(({ sound }) => SOUNDS[sound]()));
    expect(played, name).toContain(old);
  }
});

test("on a server there is no sound, and asking for one does no harm", async () => {
  setVolume(0.5);
  hush();
  expect(prepare("heart")).toBeUndefined();
  expect(await play("heart")).toBe(false);
});

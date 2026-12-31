/* The sounds of the icons as files: every name is there, and every file is an MP3 of a sensible size. They are heard in e2e/icon-sounds.spec.ts. */
import { expect, test } from "vitest";

import { SOUNDS, hush, play, prepare, setVolume } from "@/components/icons/icon-player";
import { LICENSE } from "@/components/icons/sounds/LICENSE";
import registry from "@/registry.json";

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
  expect(files?.filter((path) => path.includes("/sounds/"))).toHaveLength(Object.keys(SOUNDS).length + 1);
});

test("on a server there is no sound, and asking for one does no harm", async () => {
  setVolume(0.5);
  hush();
  expect(prepare("heart")).toBeUndefined();
  expect(await play("heart")).toBe(false);
});

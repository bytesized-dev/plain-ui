import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { SCORES } from "@/components/icons/icon-scores";
import { LISTED } from "@/lib/listed-icons";

test("every icon on the wall has a sound, and the pictures each have an MP3 of their own", () => {
  for (const { sound } of LISTED) if (sound) expect(Object.keys(SCORES)).toContain(sound);
  const pictures = LISTED.filter(({ sound }) => !sound);
  const clips = pictures.map(({ name }) => {
    const bytes = readFileSync(`public/icon-sounds/${name}.mp3`);
    expect([bytes[0], bytes[1] & 0xe0], name).toEqual([0xff, 0xe0]);
    return bytes.toString("base64");
  });
  expect(new Set(clips).size).toBe(pictures.length);
});

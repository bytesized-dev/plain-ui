import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

import { LISTED } from "@/lib/listed-icons";

test("every icon on the wall has a distinct MP3", () => {
  const clips = LISTED.map(({ name, sound }) => {
    const clip = sound
      ? readFileSync(`components/icons/sounds/${sound}.ts`, "utf8").match(/mp3: "([^"]+)"/)?.[1]
      : readFileSync(`public/icon-sounds/${name}.mp3`).toString("base64");
    const bytes = Buffer.from(clip ?? "", "base64");
    expect([bytes[0], bytes[1] & 0xe0], name).toEqual([0xff, 0xe0]);
    return clip;
  });
  expect(new Set(clips).size).toBe(LISTED.length);
});

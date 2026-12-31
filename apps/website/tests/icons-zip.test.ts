import { inflateRawSync } from "node:zlib";

import { expect, test } from "vitest";

import { iconSvg } from "@/lib/icon-svg";
import { iconsZip } from "@/lib/icons-zip";
import { ICON_STYLES, ICONS } from "@/lib/icons";

/* Reads the zip the way a program does: from the list at its end. */
function unzip(file: Buffer) {
  const end = file.length - 22;
  expect(file.readUInt32LE(end)).toBe(0x06054b50);
  const files = new Map<string, string>();
  let at = file.readUInt32LE(end + 16);
  for (let i = 0; i < file.readUInt16LE(end + 10); i++) {
    expect(file.readUInt32LE(at)).toBe(0x02014b50);
    const size = file.readUInt32LE(at + 20);
    const long = file.readUInt16LE(at + 28);
    const start = file.readUInt32LE(at + 42);
    const name = file.toString("utf8", at + 46, at + 46 + long);
    expect(file.readUInt32LE(start)).toBe(0x04034b50);
    const data = start + 30 + file.readUInt16LE(start + 26) + file.readUInt16LE(start + 28);
    files.set(name, inflateRawSync(file.subarray(data, data + size)).toString());
    at += 46 + long;
  }
  return files;
}

test("the download has every free icon in every style, and the license", () => {
  const files = unzip(iconsZip());
  expect(files.size).toBe(ICONS.length * ICON_STYLES.length + 1);
  expect(files.get("plain-icons/LICENSE.txt")).toContain("MIT License");
  expect(files.get("plain-icons/outline/bell.svg")).toBe(iconSvg("bell", "outline"));
  expect(files.get("plain-icons/glass/bell.svg")).toBe(iconSvg("bell", "glass"));
});

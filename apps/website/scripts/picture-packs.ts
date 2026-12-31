/*
 * The pictures of Plain Pro in packs. They are too large for this repository, so it has only pictures.json, with the
 * packs the website uses. The files come from the address in it, which Plain Pro publishes. A pack is one file: how long
 * its list is (4 bytes), the list of names and sizes, then the pictures one after the other. It is named by its own sum,
 * so a pack never changes and a broken one is noticed.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Every file in them is a picture from Plain Pro. Git ignores them (.gitignore). */
export const PICTURES = ["public/pro", "content/pro/icon-pictures"];
export type Packs = { from: string; packs: Record<string, string> };

/** Cloudflare takes files up to 25 MB. */
const LARGEST = 20_000_000;

/** What is in the folders, sorted by name, as the packs they belong to: one for each product or set of screens. */
export function packsOf(root = ".") {
  const groups = new Map<string, { file: string; bytes: Buffer }[]>();
  for (const folder of PICTURES) {
    if (!existsSync(join(root, folder))) continue;
    const files = readdirSync(join(root, folder), { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/"));
    for (const file of files.filter((one) => /\.(avif|mp4)$/.test(one)).sort()) {
      const group = folder !== PICTURES[0] ? "icon-pages" : file.includes("/") ? file.split("/")[0] : file.split("-")[0].replace(/\..*/, "");
      groups.set(group, [...(groups.get(group) ?? []), { file: `${folder}/${file}`, bytes: readFileSync(join(root, folder, file)) }]);
    }
  }
  const packs: Record<string, { id: string; bytes: Buffer }> = {};
  for (const [group, files] of [...groups].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const parts: (typeof files)[] = [[]];
    let size = 0;
    for (const one of files) {
      if (size && size + one.bytes.length > LARGEST) {
        parts.push([]);
        size = 0;
      }
      parts.at(-1)!.push(one);
      size += one.bytes.length;
    }
    parts.forEach((part, at) => {
      const list = Buffer.from(JSON.stringify(part.map(({ file, bytes }) => [file, bytes.length])));
      const length = Buffer.alloc(4);
      length.writeUInt32BE(list.length);
      const bytes = Buffer.concat([length, list, ...part.map((one) => one.bytes)]);
      packs[at ? `${group}-${at + 1}` : group] = { id: createHash("sha256").update(bytes).digest("hex").slice(0, 32), bytes };
    });
  }
  return packs;
}

/** The files of a pack that was downloaded. */
export function open(pack: Buffer, id: string) {
  if (createHash("sha256").update(pack).digest("hex").slice(0, 32) !== id) throw new Error(`The pack ${id} did not arrive whole.`);
  let at = 4 + pack.readUInt32BE(0);
  const list: [string, number][] = JSON.parse(pack.subarray(4, at).toString("utf8"));
  return list.map(([file, size]) => {
    if (!PICTURES.some((folder) => file.startsWith(`${folder}/`)) || file.split("/").includes("..")) throw new Error(`${file} is not a place for a picture.`);
    return { file, bytes: pack.subarray(at, (at += size)) };
  });
}

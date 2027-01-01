/*
 * Writes content/pro/films.json: which screens and blocks have a film for their card, and the sums of its files. The films
 * are in Plain Pro, in pictures/films/, and its demos give them to the site (lib/films.ts). Merge them there first and wait
 * for that deploy, then merge the list here.
 *
 *   pnpm pro:films
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { proFolder } from "../lib/pro-folder.ts";

const PHONE = "-phone.mp4";
const folder = join(proFolder(), "../pictures/films");
const files = readdirSync(folder).filter((file) => file.endsWith(".mp4")).sort();
const sum = (file: string) => createHash("sha256").update(readFileSync(join(folder, file))).digest("hex").slice(0, 8);
const list = files.filter((file) => !file.endsWith(PHONE)).map((file) => {
  const name = file.slice(0, -".mp4".length);
  return [name, [sum(file), ...(files.includes(name + PHONE) ? [sum(name + PHONE)] : [])]] as const;
});
writeFileSync("content/pro/films.json", `{\n${list.map(([name, sums]) => `  ${JSON.stringify(name)}: ${JSON.stringify(sums)}`).join(",\n")}\n}\n`);
console.log(`${list.length} cards have a film.`);

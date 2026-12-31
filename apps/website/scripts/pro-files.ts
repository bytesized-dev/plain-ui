/*
 * Brings the pictures of Plain Pro that pictures.json names. The build and the tests run it first, and it only
 * downloads the packs that are new.
 *
 *   pnpm pro:files          every picture, about 360 MB the first time
 *   pnpm pro:files --few    only the ones that pnpm dev reads itself. The browser gets the others from the live site
 *   pnpm pro:files --save   after new pictures: puts them into Plain Pro (lib/pro-folder.ts), and writes pictures.json.
 *                           Merge Plain Pro first, because the website asks its address for them
 *
 * PLAIN_PICTURES=<address> takes them from another place, such as the demos running on this computer.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { PICTURES, open, packsOf, type Packs } from "./picture-packs.ts";

const LIST = "pictures.json";
/** Which packs are here, with their files. */
const HERE = "node_modules/.cache/pro-files.json";
const AT_ONCE = 8;
const wanted: Packs = JSON.parse(readFileSync(LIST, "utf8"));
const from = process.env.PLAIN_PICTURES ?? wanted.from;

const [option] = process.argv.slice(2);
type Here = Record<string, { id: string; files: string[] }>;

const write = (file: string, data: string | Buffer) => {
  mkdirSync(dirname(file), { recursive: true });
  /* In one step, because the checks run side by side. */
  writeFileSync(`${file}.${process.pid}.part`, data);
  renameSync(`${file}.${process.pid}.part`, file);
};

async function download(id: string): Promise<Buffer> {
  for (let left = 2; ; left--) {
    try {
      const answer = await fetch(`${from}/${id}.pack`, { signal: AbortSignal.timeout(120_000) });
      if (!answer.ok) throw new Error(`${answer.url} answered ${answer.status}`);
      return Buffer.from(await answer.arrayBuffer());
    } catch (error) {
      if (!left) throw error;
    }
  }
}

async function bring() {
  const here: Here = existsSync(HERE) ? JSON.parse(readFileSync(HERE, "utf8")) : {};
  const due = Object.entries(wanted.packs).filter(([name, id]) => (option !== "--few" || name.startsWith("icon-pages")) && (here[name]?.id !== id || !here[name].files.every((file) => existsSync(file))));
  const gone = Object.keys(here).filter((name) => !wanted.packs[name]);
  if (!due.length && !gone.length) return;
  const next: Here = { ...here };
  const waiting = [...due];
  const lane = async () => {
    for (let one = waiting.shift(); one; one = waiting.shift()) {
      const [name, id] = one;
      const files = open(await download(id), id);
      for (const { file, bytes } of files) write(file, bytes);
      next[name] = { id, files: files.map(({ file }) => file) };
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, lane));
  for (const name of gone) delete next[name];
  const kept = new Set(Object.values(next).flatMap(({ files }) => files));
  for (const { files } of Object.values(here)) for (const file of files) if (!kept.has(file)) rmSync(file, { force: true });
  write(HERE, JSON.stringify(next));
  console.log(`${due.length} packs of pictures came from ${from}`);
}

async function save() {
  const { proFolder } = await import("../lib/pro-folder.ts");
  const to = join(proFolder(), "../pictures");
  for (const folder of PICTURES) {
    rmSync(join(to, folder), { recursive: true, force: true });
    cpSync(folder, join(to, folder), { recursive: true });
  }
  const packs = packsOf();
  writeFileSync(LIST, `${JSON.stringify({ from: wanted.from, packs: Object.fromEntries(Object.entries(packs).map(([name, { id }]) => [name, id])) }, null, 2)}\n`);
  write(HERE, JSON.stringify(Object.fromEntries(Object.entries(packs).map(([name, { id, bytes }]) => [name, { id, files: open(bytes, id).map(({ file }) => file) }]))));
  console.log(`${Object.keys(packs).length} packs. Merge the pictures in Plain Pro first, then ${LIST} here.`);
}

if (option === "--save") await save();
else
  await bring().catch((error: Error) => {
    /* Without a connection the site still runs. Only the page of a Pro icon misses its picture. */
    if (option !== "--few") throw error;
    console.warn(`The pictures of the Pro icons are not here: ${error.message}`);
  });

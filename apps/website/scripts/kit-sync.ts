/*
 * Brings the free kit into the website, and the change notes, which are for both. The kit is at the root of this repository and the website
 * uses a copy of its files, which git ignores (.gitignore). So never change one of them here:
 * change it at the root. Every command of the website runs this first.
 *
 * pnpm kit:sync                                          bring what changed
 * node scripts/kit-sync.ts --watch <command> [options]   the same, run the command, and bring each later change too
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { FILES, FOLDERS, inKit, local } from "./kit-files.mjs";

const KIT = "../..";
const DOCS = /(?<![\w/-])(@\/)?docs\/(?=(?:demos|examples|screen-demos|product-demos|samples)["/]|example\b|icon-(?:drawings|outlines)\b)/g;
/** What ships stays as it is, to the byte. */
const SHIPS = /^(\.changes|components\/(ui|blocks|screens|icons|parley)|preview|registry|public)\/|^registry\.json$/;

const under = (folder: string) =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((file) => file.isFile() && file.name !== ".DS_Store")
        .map((file) => join(file.parentPath, file.name).slice(join(folder).length + 1).replaceAll("\\", "/"))
    : [];

function sync() {
  let changed = 0;
  const kept = new Set<string>(FILES);
  for (const folder of FOLDERS) for (const file of under(join(KIT, inKit(folder)))) kept.add(local(`${folder}/${file}`));
  for (const file of kept) {
    const raw = readFileSync(join(KIT, inKit(file)));
    const is = SHIPS.test(file) ? raw : Buffer.from(raw.toString("utf8").replace(DOCS, "$1components/docs/"));
    if (statSync(file, { throwIfNoEntry: false })?.size === is.length && readFileSync(file).equals(is)) continue;
    changed++;
    mkdirSync(dirname(file), { recursive: true });
    /* In one step, because the checks run side by side and another one may be reading it. */
    const part = `${file}.${process.pid}.part`;
    writeFileSync(part, is);
    renameSync(part, file);
  }
  for (const folder of FOLDERS)
    for (const file of under(folder)) {
      if (kept.has(`${folder}/${file}`) || file.endsWith(".part")) continue;
      changed++;
      rmSync(join(folder, file), { force: true });
    }
  return changed;
}

const [option, command, ...options] = process.argv.slice(2);
const changed = sync();
if (changed) console.log(`${changed} files of the kit changed`);

if (option === "--watch") {
  /* Looks at the times twice a second. A watcher of the system misses a file that an editor or git replaces. */
  const times = () => [...FOLDERS.flatMap((folder) => under(join(KIT, inKit(folder))).map((file) => join(KIT, inKit(folder), file))), ...FILES.map((file) => join(KIT, inKit(file)))].map((file) => `${file} ${statSync(file, { throwIfNoEntry: false })?.mtimeMs}`).join();
  let last = times();
  setInterval(() => {
    try {
      const now = times();
      if (now === last) return;
      const count = sync();
      last = now;
      if (count) console.log(`${count} files of the kit changed`);
    } catch (error) {
      /* A file that is being moved or saved right now. The next look brings it. */
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }, 500).unref();
  const child = spawn(command, options, { stdio: "inherit" });
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => child.kill(signal));
  child.on("exit", (code) => process.exit(code ?? 0));
}

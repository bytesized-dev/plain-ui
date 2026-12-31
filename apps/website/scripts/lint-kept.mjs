import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";

/** The same folder in the other worktrees of this repository. */
export function worktrees() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  try {
    const folder = git("rev-parse", "--show-prefix").trim();
    return git("worktree", "list", "--porcelain")
      .split("\n")
      .flatMap((line) => (line.startsWith("worktree ") ? [resolve(line.slice("worktree ".length).trim(), folder)] : []));
  } catch {
    return [];
  }
}

/* Some rules ask if "pages" or "app/" is anywhere in the address of a file, so in such a folder they find other things. */
const usual = (root) => !/pages|app[\\/]/.test(root + sep);
const inJson = (root) => JSON.stringify(root + sep).slice(1, -1);
const time = (file) => statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0;

/**
 * Starts what ESLint keeps in this folder from the newest that another worktree has. ESLint itself then
 * checks the text of each file, the rules and the packages. One that can't be read, because it is being written
 * for example, is left alone, and without any the first time is only slower.
 */
export function startKept(kept, here, others) {
  if (existsSync(resolve(here, kept)) || !usual(here)) return;
  const from = others.filter((root) => root !== here && usual(root) && time(resolve(root, kept)));
  for (const root of from.sort((one, two) => time(resolve(two, kept)) - time(resolve(one, kept)))) {
    try {
      const text = readFileSync(resolve(root, kept), "utf8").replaceAll(inJson(root), () => inJson(here));
      JSON.parse(text);
      const part = resolve(here, `${kept}.${process.pid}`);
      mkdirSync(dirname(part), { recursive: true });
      writeFileSync(part, text);
      renameSync(part, resolve(here, kept));
      return;
    } catch {}
  }
}

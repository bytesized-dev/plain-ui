/*
 * Takes every saved picture and film again after a change to the logo. It needs this site on
 * port 3000, Plain Pro built and started on port 3001, and ffmpeg. The films take hours.
 *
 *   pnpm logo:pictures ../plain-pro/kit              pictures, then films
 *   pnpm logo:pictures ../plain-pro/kit pictures     only the pictures
 *   pnpm logo:pictures ../plain-pro/kit films        only the films
 */
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

import { SCREENS } from "@/lib/screens";

import { KINDS, writeStamp } from "./logo-stamp";

const [kit, only] = process.argv.slice(2);
if (!kit || (only && !KINDS.includes(only as (typeof KINDS)[number]))) throw new Error("Say where Plain Pro's kit is: pnpm logo:pictures ../plain-pro/kit [pictures|films]");
const pro = resolve(kit);
const MODES = ["light", "dark"];

const run = (command: string, args: string[], cwd = ".", env: Record<string, string> = {}) =>
  new Promise<void>((done, fail) => {
    spawn(command, args, { cwd, stdio: "inherit", env: { ...process.env, ...env } }).on("exit", (code) => (code === 0 ? done() : fail(new Error(`${command} ${args.join(" ")} ended with ${code}`))));
  });

function pictures() {
  const { products, sets, components } = JSON.parse(readFileSync("content/pro/catalogue.json", "utf8")) as { products: { name: string }[]; sets: { id: string }[]; components: { name: string }[] };
  const take = (...args: string[]) => execFileSync("pnpm", args, { stdio: "inherit" });
  take("screen:pictures", ...SCREENS.map((screen) => screen.name));
  take("pro:pictures", ...products.map((one) => one.name), ...sets.map((one) => one.id), ...components.map((one) => one.name), "--at-once", "8");
  take("search:pictures", "--all");
}

const length = (file: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));

/** The film of one product, in four parts side by side. */
async function productFilm(name: string, mode: string) {
  const quarter = length(`public/pro/${name}-video-${mode}.mp4`) / 4;
  /* Whole pictures, so one part ends where the next starts. */
  const at = (part: number) => String(Math.round(part * quarter * 60) / 60);
  const out = join(pro, "product-video");
  for (const file of readdirSync(out, { withFileTypes: true })) if (file.isFile() && file.name.startsWith(`${name}-${mode}-`)) rmSync(join(out, file.name));
  await Promise.all([0, 1, 2, 3].map((part) => run("pnpm", ["product:video", name, "--mode", mode, "--from", at(part), "--to", at(part + 1)], pro)));
  await run("pnpm", ["product:video", name, "--mode", mode, "--join"], pro);
  for (const end of ["mp4", "avif"]) copyFileSync(join(out, `${name}-video-${mode}.${end}`), `public/pro/${name}-video-${mode}.${end}`);
}

/** The film of the AI assistant app is made another way. */
async function roomFilm() {
  await run("pnpm", ["product:room", "plates"], pro);
  for (const mode of MODES) await Promise.all([0, 1, 2, 3].map((part) => run("pnpm", ["product:room", "film", "--mode", mode, "--part", `${part}/4`], pro)));
  await run("pnpm", ["product:room", "join"], pro);
  for (const mode of MODES) for (const end of ["mp4", "avif"]) copyFileSync(join(pro, `product-video/room/loft-video-${mode}.${end}`), `public/pro/loft-video-${mode}.${end}`);
}

async function films() {
  /* Checked first, or it only shows once a whole film is made. */
  if (!execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8" }).includes("libaom-av1")) throw new Error("The films need an ffmpeg with the libaom-av1 encoder");
  execFileSync("mkdir", ["-p", join(pro, "product-video")]);
  const names = readdirSync("public/pro").flatMap((file) => (file.endsWith("-video-light.mp4") ? [file.replace("-video-light.mp4", "")] : []));
  for (const name of names.filter((one) => one !== "loft")) for (const mode of MODES) await productFilm(name, mode);
  await roomFilm();
}

async function main() {
  if (only !== "films") {
    pictures();
    writeStamp("pictures");
  }
  if (only !== "pictures") {
    await films();
    writeStamp("films");
  }
}

void main();

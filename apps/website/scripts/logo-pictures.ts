/*
 * Takes every saved picture and film again after a change to the logo. It needs this site on
 * port 3000, Plain Pro built and started on port 3001, and ffmpeg. The films take about two hours.
 *
 *   pnpm logo:pictures ../plain-pro/kit              pictures, then films
 *   pnpm logo:pictures ../plain-pro/kit pictures     only the pictures
 *   pnpm logo:pictures ../plain-pro/kit films        only the films
 */
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

import { SCREENS } from "@/lib/screens";

import { KINDS, writeStamp } from "./logo-stamp";

const [kit, only] = process.argv.slice(2);
if (!kit || (only && !KINDS.includes(only as (typeof KINDS)[number]))) throw new Error("Say where Plain Pro's kit is: pnpm logo:pictures ../plain-pro/kit [pictures|films]");
const pro = resolve(kit);

const run = (command: string, args: string[], cwd: string) =>
  new Promise<void>((done, fail) => {
    spawn(command, args, { cwd, stdio: "inherit" }).on("exit", (code) => (code === 0 ? done() : fail(new Error(`${command} ${args.join(" ")} ended with ${code}`))));
  });

function pictures() {
  const { products, sets, components } = JSON.parse(readFileSync("content/pro/catalogue.json", "utf8")) as { products: { name: string }[]; sets: { id: string }[]; components: { name: string }[] };
  const take = (...args: string[]) => execFileSync("pnpm", args, { stdio: "inherit" });
  take("screen:pictures", ...SCREENS.map((screen) => screen.name));
  take("pro:pictures", ...products.map((one) => one.name), ...sets.map((one) => one.id), ...components.map((one) => one.name), "--at-once", "8");
  take("search:pictures", "--all");
}

/** Every film again, the wide one and the one for a phone, one after another. */
async function films() {
  /* Checked first, or it only shows once a whole film is made. */
  if (!execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8" }).includes("libaom-av1")) throw new Error("The films need an ffmpeg with the libaom-av1 encoder");
  const out = join(pro, "product-video");
  for (const [film, name, phone] of readdirSync("public/pro").flatMap((file) => [/^(.+)-loop(-phone)?\.mp4$/.exec(file) ?? []])) {
    if (!film) continue;
    const take = ["product:video", name, "--loop", ...(phone ? ["--phone"] : [])];
    /* The parts of an older one would go in it too. */
    if (existsSync(out)) for (const file of readdirSync(out)) if (file.startsWith(`${name}-loop${phone ?? ""}-dark-`)) rmSync(join(out, file));
    await run("pnpm", take, pro);
    await run("pnpm", [...take, "--join"], pro);
    for (const size of phone ? [phone] : ["", "-small"]) for (const end of ["mp4", "avif"]) copyFileSync(join(out, `${name}-loop${size}.${end}`), `public/pro/${name}-loop${size}.${end}`);
  }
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

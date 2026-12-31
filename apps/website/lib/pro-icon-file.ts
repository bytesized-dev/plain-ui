/* The large picture of an icon of Plain Pro, for its own page. Only for the server. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const fileOf = (name: string) => readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), "content/pro/icon-pictures", `${name}.avif`));

/** The picture itself, for a style. It is on the page and not a file of its own, because there are over a thousand and Cloudflare takes so many files. */
export const proIconPicture = (name: string) => `url("data:image/avif;base64,${fileOf(name).toString("base64")}")`;

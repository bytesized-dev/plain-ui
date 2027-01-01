/*
 * A picture of a real screen, ready to stand in the picture of a shared link. next/og reads no
 * AVIF, so it is made into a JPEG at the size it is drawn in.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { cacheLife } from "next/cache";

export type Shot = { src: string; width: number; height: number };

/**
 * `of` is an address under public/. A picture that was not brought here (`pnpm dev` takes a few) is left out.
 * With a `height` it is cut to that, from its top left corner.
 */
export async function shotOf(of: string | undefined, width: number, height?: number): Promise<Shot | undefined> {
  /* Made while the site is built, as the picture it goes in. Without this a server would make both for every visit. */
  "use cache";
  /* A picture changes only with a new build, so a server never has to paint it again. */
  cacheLife("max");
  if (!of) return;
  const file = join(/*turbopackIgnore: true*/ process.cwd(), "public", of);
  if (!existsSync(file)) return;
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp(readFileSync(file)).resize(width, height, { fit: "cover", position: "left top" }).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toBuffer({ resolveWithObject: true });
  return { src: `data:image/jpeg;base64,${data.toString("base64")}`, width: info.width, height: info.height };
}

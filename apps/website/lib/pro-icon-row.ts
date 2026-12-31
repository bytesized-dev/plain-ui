/* An icon of Plain Pro on the picture of a shared link. It is apart from lib/pro-icon-file.ts, because sharp reads the clock when it loads, and a page that is built ahead may not. */
import sharp from "sharp";

import { colourOf } from "@/lib/design-tokens";
import { ICON_STYLES } from "@/lib/icons";
import { fileOf } from "@/lib/pro-icon-file";
import { ICON_LOOKS, looksOf } from "@/lib/pro-icon-pictures";

/** Every style in a row, in the colours of dark mode, for a shared link. */
export async function proIconRow(name: string, size: number, gap: number) {
  const { data, info } = await sharp(fileOf(name)).resize({ height: size }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = (size + gap) * ICON_STYLES.length;
  const points = Buffer.alloc(width * size * 4);
  const rgb = (token: string) => [1, 3, 5].map((at) => parseInt(colourOf(token, "dark").slice(at, at + 2), 16));
  const [ink, brand] = [rgb("--ink"), rgb("--brand")];
  for (const [place, { id }] of ICON_STYLES.entries())
    for (const look of looksOf(id))
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const seen = data[(y * info.width + ICON_LOOKS.indexOf(look) * size + x) * 4 + 3];
          const to = (y * width + place * (size + gap) + x) * 4;
          if (seen > points[to + 3]) points.set([...(look === "accent-stone" ? brand : ink), seen], to);
        }
  const png = await sharp(points, { raw: { width, height: size, channels: 4 } }).png().toBuffer();
  return { width, height: size, src: `data:image/png;base64,${png.toString("base64")}` };
}

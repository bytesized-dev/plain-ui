/*
 * The free icons as one download, at /downloads/plain-icons.zip: every one in every style, as SVG,
 * with the license. It is what the email of the icons page links to (lib/accounts.ts). Node only.
 */
import { readFileSync } from "node:fs";

import { iconSvg } from "@/lib/icon-svg";
import { ICON_STYLES, ICONS } from "@/lib/icons";
import { zip } from "@/lib/zip";

export const iconsZip = () =>
  zip([
    { path: "plain-icons/LICENSE.txt", text: readFileSync("../../LICENSE", "utf8") },
    ...ICON_STYLES.flatMap(({ id }) => ICONS.map(({ name }) => ({ path: `plain-icons/${id}/${name}.svg`, text: iconSvg(name, id) }))),
  ]);

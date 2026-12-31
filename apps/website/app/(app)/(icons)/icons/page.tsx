import type { Metadata } from "next";

import { drawingsOf } from "@/components/docs/icon-outlines";
import { IconsApp } from "@/components/plain-icons/app";
import { FIRST_GROUPS } from "@/components/plain-icons/types";
import { ALL_ICONS } from "@/lib/all-icons";
import { ICONS, ICON_CATEGORIES, iconStyles } from "@/lib/icons";
import { LISTED } from "@/lib/listed-icons";

export const metadata: Metadata = {
  title: "Icons",
  description: `Animated SVG icons drawn for 16px, in ${iconStyles()}. Pick one to copy it, download it or install it with the shadcn CLI.`,
};

/* What comes with the page: the first categories. The rest load as someone gets near them. */
const FIRST = Object.assign({}, ...ICON_CATEGORIES.slice(0, FIRST_GROUPS).map(({ id }) => drawingsOf(id)));

export default function IconsPage() {
  return <IconsApp listed={LISTED} outlines={FIRST} total={ALL_ICONS.length} free={ICONS.length} />;
}

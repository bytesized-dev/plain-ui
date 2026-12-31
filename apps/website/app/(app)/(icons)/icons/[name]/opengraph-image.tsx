import { notFound } from "next/navigation";

import { ahead } from "@/lib/ahead";
import { ALL_ICONS, findAnyIcon, isPro } from "@/lib/all-icons";
import { colourOf } from "@/lib/design-tokens";
import { iconSvg } from "@/lib/icon-svg";
import { ICON_STYLES, iconStyles } from "@/lib/icons";
import { DRAWING, GAP, OG_SIZE, ogImage } from "@/lib/og";
import { proIconRow } from "@/lib/pro-icon-row";

export const alt = "The icon in every style, with its name";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return ahead(ALL_ICONS.map(({ name }) => ({ name })));
}

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  const icon = findAnyIcon((await params).name);
  if (!icon) notFound();
  return ogImage({
    kind: isPro(icon) ? "Pro icon" : "Icon",
    title: icon.title,
    text: `An animated icon for React, in ${iconStyles()}.`,
    foot: isPro(icon) ? "Comes with Plain Pro" : `npx shadcn@latest add @plain-ui/icon-${icon.name}`,
    ...(isPro(icon) ? { row: await proIconRow(icon.name, DRAWING, GAP) } : { drawings: ICON_STYLES.map((s) => iconSvg(icon.name, s.id, colourOf("--brand", "dark"))) }),
  });
}

import type { IconVariant } from "@/components/icons/icon";
import { ICON_LOOKS, SHEET_COLUMNS, looksOf, type InSheet } from "@/lib/pro-icon-pictures";
import { cn } from "@/lib/utils";

/*
 * An icon of Plain Pro. The site has no lines of it, only pictures, so this shows a part of one
 * in the colour of the text around it. It stands still. Its looks are in app/site.css.
 */

const layers = (style: IconVariant, picture: (look: (typeof ICON_LOOKS)[number]) => React.CSSProperties, size: number | undefined, className?: string) => (
  <span aria-hidden className={cn("pro-icon", className)} style={size ? { width: size, height: size } : undefined}>
    {looksOf(style).map((look) => (
      // eslint-disable-next-line shadcn/no-inline-styles -- custom properties that name the pictures of this icon
      <span key={look} data-look={look} style={picture(look)} />
    ))}
  </span>
);

/** Where a cell is, in a picture with this many next to each other. */
const cell = (at: number, columns: number, picture?: string) => ({ "--at-x": at % columns, "--at-y": Math.floor(at / columns), "--columns": columns, ...(picture && { "--picture": picture }) }) as React.CSSProperties;

/** One of a list, up to 32px. The icons of a category share a picture, so a list asks for few. */
export function ProIconSmall({ sheet, variant = "outline", size, className }: { sheet: InSheet; variant?: IconVariant; size?: number; className?: string }) {
  return layers(variant, (look) => cell(sheet.at, SHEET_COLUMNS, `url("/pro/icons/${sheet.category}-${look}.avif?v=${sheet.version}")`), size, className);
}

/** One on its own page, up to 128px. The picture has every look, and is in the --picture of something around it. */
export function ProIconLarge({ variant = "outline", size, className }: { variant?: IconVariant; size?: number; className?: string }) {
  return layers(variant, (look) => cell(ICON_LOOKS.indexOf(look), ICON_LOOKS.length), size, className);
}

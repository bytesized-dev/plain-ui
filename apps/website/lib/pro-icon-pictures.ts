import type { IconVariant } from "@/components/icons/icon";
import type { IconCategory } from "@/lib/icons";

/*
 * How the pictures of the icons of Plain Pro are laid out. scripts/pro-icons.ts makes them and
 * components/docs/pro-icon.tsx shows them. It is small, because the browser gets it.
 */

/** What Plain knows about an icon of Plain Pro. */
export type ProIcon = { name: string; title: string; category: IconCategory; words: string; /** What it does when it plays. */ motion: string };

/** Every look in a picture, in this order: the styles, with accent in two parts because it has two colours. */
export const ICON_LOOKS = ["outline", "solid", "duotone", "tonal", "glass", "accent-line", "accent-stone"] as const;

/** How many icons stand next to each other in the picture of a category. */
export const SHEET_COLUMNS = 12;

/** The looks that make a style. */
export const looksOf = (style: IconVariant): readonly (typeof ICON_LOOKS)[number][] => (style === "accent" ? ["accent-line", "accent-stone"] : [style]);

/** Where an icon is in the pictures: its category, and its place there. */
export type InSheet = { category: IconCategory; at: number; /** Changes with the pictures, so a browser never pairs an old one with a new list. */ version: string };

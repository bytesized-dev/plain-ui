/*
 * Every icon there is: the free ones of the kit and the ones of Plain Pro. The kit's lib/icons.ts
 * has only the free ones. The names of Pro come from content/pro/icons.json, which pnpm pro:icons
 * writes. Only for the server: a list with every word in it is large.
 */
import pro from "@/content/pro/icons.json";
import { rankIcons } from "@/lib/icon-search";
import { ICONS, ICON_CATEGORIES, type IconCategory, type IconName } from "@/lib/icons";
import type { InSheet, ProIcon } from "@/lib/pro-icon-pictures";

export type FreeIcon = { name: IconName; title: string; category: IconCategory; words: string };
export type ProIconItem = ProIcon & { sheet: InSheet };
export type AnyIcon = FreeIcon | ProIconItem;

/** The icons of the kit. */
export const FREE_ICONS: readonly FreeIcon[] = ICONS;

const free = new Set<string>(FREE_ICONS.map((icon) => icon.name));

const count = new Map<string, number>();
/** The icons of Plain Pro. One that the kit has too is free. */
export const PRO_ICONS: ProIconItem[] = (pro.icons as ProIcon[])
  .map((icon) => {
    const at = count.get(icon.category) ?? 0;
    count.set(icon.category, at + 1);
    return { ...icon, sheet: { category: icon.category, at, version: pro.pictures } };
  })
  .filter((icon) => !free.has(icon.name));

export const isPro = (icon: AnyIcon): icon is ProIconItem => "sheet" in icon;

const inCategory = (id: IconCategory): AnyIcon[] => [...FREE_ICONS, ...PRO_ICONS].filter((icon) => icon.category === id);

/** Every icon by category, the free ones first in each. */
export const ALL_ICONS: AnyIcon[] = ICON_CATEGORIES.flatMap(({ id }) => inCategory(id));

const byName = new Map(ALL_ICONS.map((icon) => [icon.name as string, icon]));
export const findAnyIcon = (name: string) => byName.get(name);

export const searchAllIcons = (query: string, limit?: number) => rankIcons(ALL_ICONS, query, limit);

/** Icons to look at next: the ones that share a name, then a word, then a category. On a tie the free one comes first. */
export function relatedTo(icon: AnyIcon, limit = 8): AnyIcon[] {
  const parts = icon.name.split("-");
  const words = new Set([...parts, ...icon.words.split(" ")]);
  const score = (other: AnyIcon) => {
    const names = other.name.split("-");
    return (
      names.filter((n) => parts.includes(n)).length * 6 +
      names.filter((n) => words.has(n)).length * 3 +
      other.words.split(" ").filter((w) => words.has(w)).length * 2 +
      (other.category === icon.category ? 3 : 0)
    );
  };
  return [...FREE_ICONS, ...PRO_ICONS]
    .filter((other) => other.name !== icon.name)
    .map((i) => ({ i, s: score(i) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.i);
}

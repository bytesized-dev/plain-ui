import { readFileSync } from "node:fs";
import { join } from "node:path";

import { drawingOf } from "@/components/docs/icon-outlines";
import { ICON_PROPS, iconInfo, iconPrompt } from "@/lib/agent";
import { findAnyIcon, isPro, relatedTo, type AnyIcon } from "@/lib/all-icons";
import { findComponent } from "@/lib/catalog";
import { iconSvg } from "@/lib/icon-svg";
import { ICON_STYLES, iconUsage } from "@/lib/icons";
import type { ItemData, Paint } from "@/lib/item-data";
import { proIconPicture } from "@/lib/pro-icon-file";
import { usersOf } from "@/lib/registry";
import { findScreen } from "@/lib/screens";

const first = (text: string) => text.match(/^.*?\.(?=\s|$)/)?.[0] ?? text;
const motion = (text: string, ...more: string[]) => ({ title: "Motion", items: [text, "It plays once when its button, link or menu item is hovered, tapped or focused.", ...more, "It stays still for people who ask for less motion."] });
const next = (icon: AnyIcon) => relatedTo(icon).map((one) => (isPro(one) ? { name: one.name, title: one.title, sheet: one.sheet } : { name: one.name, title: one.title, drawing: drawingOf(one.name) }));

/** Every component and screen of Plain that shows this icon. */
const usesOf = (item: string) =>
  usersOf(item).flatMap((user) => {
    const component = findComponent(user);
    const screen = component ? undefined : findScreen(user);
    return component ? [{ href: `/components/${user}`, title: component.title }] : screen ? [{ href: `/screens/${user}`, title: screen.title }] : [];
  });

/** What the view shows of an icon. In a file of its own, because it brings the drawing of every icon. One of Plain Pro has pictures, and no lines, SVG or code. */
export async function iconData(name: string, paint: Paint): Promise<ItemData | undefined> {
  const icon = findAnyIcon(name);
  if (!icon) return;
  const { title } = icon;
  if (isPro(icon)) return { title, text: first(icon.motion), install: `@plain-pro/icon-${name}`, code: [], examples: [], picture: proIconPicture(name), lists: [motion(icon.motion)], related: [], icons: next(icon), prompt: { full: "", link: "" } };
  const info = iconInfo(icon);
  const prompt = iconPrompt(icon);
  const source = readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), info.file), "utf8");
  const code = await Promise.all(
    [
      ...ICON_STYLES.flatMap(({ id }) => [
        { of: id, label: "Usage", lang: "tsx" as const, code: iconUsage(icon.name, id) },
        { of: id, label: "SVG", lang: "html" as const, code: iconSvg(icon.name, id) },
      ]),
      { label: "Code", file: info.file, lang: "tsx" as const, code: source },
    ].map(async ({ lang, ...one }) => ({ ...one, html: await paint(one.code, lang) })),
  );
  return {
    title,
    text: first(info.motion),
    install: `@plain-ui/${info.item}`,
    code,
    examples: [],
    drawing: drawingOf(icon.name),
    lists: [motion(info.motion, 'To choose the moment yourself, set play="none" and call play() on its ref.')],
    props: ICON_PROPS,
    related: usesOf(info.item),
    icons: next(icon),
    prompt: { full: prompt, link: prompt },
  };
}

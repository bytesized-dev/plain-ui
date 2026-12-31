/*
 * An icon as markdown. It brings the drawing of every icon, so it is apart from lib/agent.ts, which most
 * pages use. Import it only where the drawings are needed.
 */
import { ICONS_ORIGIN } from "@/lib/addresses";
import { findAnyIcon, isPro, relatedTo, type ProIconItem } from "@/lib/all-icons";
import { ICON_PROPS, IN_PRO, fence, iconInfo, installCommand, list, propsTable, read } from "@/lib/agent";
import { iconSvg } from "@/lib/icon-svg";
import { ICON_CATEGORIES, ICON_STYLES, iconStyles, iconUsage } from "@/lib/icons";

const ICON_TRIGGER = "The whole button, link, menu item, option or tab around the icon sets it off. `data-icon-trigger` marks any other element as the trigger.";

/** An icon of Plain Pro: what it is, and the free ones that are near it. */
function proIconMarkdown(icon: ProIconItem) {
  const near = relatedTo(icon, Infinity).filter((i) => !isPro(i)).slice(0, 8);
  return [
    `# ${icon.title} icon`,
    `An animated icon, in ${iconStyles()}. ${icon.motion}`,
    `${IN_PRO}. Someone who has Pro installs it as \`@plain-pro/icon-${icon.name}\`, with their key.`,
    list([`Category: ${ICON_CATEGORIES.find((c) => c.id === icon.category)!.label}`, `Page: ${ICONS_ORIGIN}/icons/${icon.name}`]),
    ...(near.length ? ["## Free icons near it", list(near.map((i) => `${i.title}: \`@plain-ui/icon-${i.name}\`, ${ICONS_ORIGIN}/icons/${i.name}.md`))] : []),
  ].join("\n\n") + "\n";
}

export function iconMarkdown(name: string, { source = true }: { source?: boolean } = {}) {
  const icon = findAnyIcon(name);
  if (!icon) return null;
  if (isPro(icon)) return proIconMarkdown(icon);
  const info = iconInfo(icon);
  const out = [
    `# ${icon.title} icon`,
    `An animated icon, in ${iconStyles()}. ${info.motion}`,
    list([
      `Registry name: \`@plain-ui/${info.item}\``,
      `Component: \`${info.component}\``,
      `Category: ${ICON_CATEGORIES.find((c) => c.id === icon.category)!.label}`,
      `File: \`${info.file}\``,
      `Page: ${info.url}`,
    ]),
    "## Install",
    fence("bash", installCommand([info.item])),
    `The command writes \`${info.file}\` and the files every icon shares: \`icon.tsx\` and the three beside it whose names start with \`icon-\`. It installs no packages.`,
    "## Usage",
    ...ICON_STYLES.flatMap((s) => [`${s.label}. ${s.text}`, fence("tsx", iconUsage(icon.name, s.id))]),
    "## Props",
    propsTable(ICON_PROPS),
    ICON_TRIGGER,
    "## SVG",
    "The same drawings as files, without the motion. If one that has a mask is pasted into a page twice, each copy needs a mask id of its own.",
    ...ICON_STYLES.flatMap((s) => [s.label, fence("svg", iconSvg(icon.name, s.id))]),
    "## Related",
    list(relatedTo(icon, 40).filter((i) => !isPro(i)).slice(0, 8).map((i) => `${i.title}: \`@plain-ui/icon-${i.name}\`, ${ICONS_ORIGIN}/icons/${i.name}.md`)),
  ];
  if (source) out.push("## Source", fence("tsx", read(info.file)));
  return out.join("\n\n") + "\n";
}

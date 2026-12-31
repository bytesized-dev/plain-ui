/*
 * The drawings of the icons for the search. This brings the code of every icon, so it is apart from
 * lib/library.ts, which the home page uses. Import it only where the drawings are needed.
 */
import { iconShapes } from "@/lib/icon-svg";
import { ICONS, ICON_STYLE, type IconName } from "@/lib/icons";

/** The shapes of one icon, for `library`. */
export const shapesOf = (name: IconName) => iconShapes(name, ICON_STYLE);

/** The shapes of every icon, by its address. */
export const shapesOfIcons = (): Record<string, string> => Object.fromEntries(ICONS.map(({ name }) => [`/icons/${name}`, shapesOf(name)]));

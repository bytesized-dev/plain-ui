/*
 * Every icon as the wall of /icons needs it. The page of all icons is built with it, and the page of one
 * icon asks for it at /api/icons/all. Only for the server: it brings the code of every icon.
 */
import { soundOf } from "@/components/docs/icon-sound-names";
import type { ListedIcon } from "@/components/plain-icons/types";
import { ALL_ICONS, isPro } from "@/lib/all-icons";

export const LISTED: ListedIcon[] = ALL_ICONS.map((icon) => (isPro(icon) ? { name: icon.name, title: icon.title, category: icon.category, words: icon.words, sheet: icon.sheet } : { ...icon, sound: soundOf(icon.name) }));

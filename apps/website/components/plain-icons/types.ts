import type { IconCategory } from "@/lib/icons";
import type { InSheet } from "@/lib/pro-icon-pictures";

/** An icon as the wall needs it. One of Plain Pro says where its picture is, and has no drawing here. */
export type ListedIcon = { name: string; title: string; category: IconCategory; words: string; sheet?: InSheet; /** One of Plain Pro that is unlocked here. It has a drawing and no picture, and is used like any other. */ pro?: boolean; /** The name of its sound. Pictures use a separate preview. */ sound?: string };

/** How many groups at the top of the wall have their drawings come with the page. */
export const FIRST_GROUPS = 3;

/** The icons at the top that are always drawn: they stand there with the page and with every letter of a search. More than a tall window shows. */
export const FIRST = 120;

/* How many places that follow each other are watched as one. In each frame in which anything moves the browser looks at every place that is watched, so one for each of a thousand icons made all motion slow. */
export const TOGETHER = 24;

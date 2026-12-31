/** How large the page in a picture of a whole screen is. Its card, its picture and what runs in the view all have this shape, so one grows into the other (item-frame.tsx). */
export const PAGE_SIZES = { wide: { width: 1440, height: 900 }, phone: { width: 390, height: 780 } };

/** The room around a component or a block where it runs in the live demos, on all four sides. */
export const PART_ROOM = 24;

/** How much smaller a part of this size has to be to fit in a box with its room. Never larger than it is. */
export const partScale = (part: { width: number; height: number }, box: { width: number; height: number }) => Math.min(1, box.width / (part.width + PART_ROOM * 2), box.height / (part.height + PART_ROOM * 2));

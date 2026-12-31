/** How large the page in a picture of a whole screen is. Its card, its picture and what runs in the view all have this shape, so one grows into the other (item-frame.tsx). */
export const PAGE_SIZES = { wide: { width: 1440, height: 900 }, phone: { width: 390, height: 780 } };

/** The room around a component or a block where it runs in the live demos, on all four sides. */
export const PART_ROOM = 24;

type Part = { width: number; height: number; /** The size has the room in it already. */ room?: boolean };

/** How large a part is where it runs, with the room around it. */
export const withRoom = ({ width, height, room }: Part) => (room ? { width, height } : { width: width + PART_ROOM * 2, height: height + PART_ROOM * 2 });

/** How much smaller a part of this size has to be to fit in a box with its room. Never larger than it is. */
export const partScale = (part: Part, box: { width: number; height: number }) => Math.min(1, box.width / withRoom(part).width, box.height / withRoom(part).height);

/** The same as a width in CSS, in a box with `container-type: size`. */
export function partWidth(part: Part) {
  const whole = withRoom(part);
  return `min(${part.width}px, ${(100 * part.width) / whole.width}cqw, ${(100 * part.width) / whole.height}cqh)`;
}

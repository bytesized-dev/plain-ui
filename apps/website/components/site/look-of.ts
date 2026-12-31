/*
 * The dark of this site is a gray of its own (app/site.css), and the live demos of Plain Pro have the black of the kit. So
 * the site sends its colours along with what it asks a frame for. A component there then looks as a free one does here,
 * and the ground around every part is clear, so the box it stands in shows through. The demos check
 * each value, and a frame that gets none keeps its own look.
 */
const COLOURS = ["canvas", "page", "surface", "field", "fill", "hover", "raised", "line", "line-soft", "line-strong", "line-field", "edge", "ink-2", "ink-3"];

/** The colours around this element, for the `look` of a message to a frame. */
export function lookOf(el: Element): Record<string, string> {
  const style = getComputedStyle(el);
  return Object.fromEntries(COLOURS.map((name) => [`--${name}`, style.getPropertyValue(`--${name}`).trim()]));
}

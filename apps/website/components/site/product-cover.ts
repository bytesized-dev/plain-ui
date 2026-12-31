/*
 * What the page of a product and the movement to it tell each other: the picture of the card it came out of,
 * which stands in the preview until that has its own.
 */
type Cover = { slug: string; /** The file its card showed. */ picture: string };

let cover: Cover | undefined;
const listeners = new Set<() => void>();

export const coverNow = () => cover;
export const noCover = () => undefined;
export function setCover(next: Cover | undefined) {
  cover = next;
  for (const tell of listeners) tell();
}
export function onCover(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

/*
 * What the page of a product and the movement to it tell each other: the picture of the card it came out of,
 * which stays over the preview until that runs, and that someone asked for the whole window.
 */
type Cover = { slug: string; /** The file its card showed. */ picture: string; /** It has grown to its place. */ there: boolean };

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

/** Someone pressed View preview. The preview hears this, or finds it when its tab opens. */
export const ASKED = "plain:whole-window";
let asked: string | undefined;
export function askWhole(slug: string) {
  asked = slug;
  window.dispatchEvent(new Event(ASKED));
}
/** True once for each time it was asked. */
export function takeAsked(slug: string) {
  if (asked !== slug) return false;
  asked = undefined;
  return true;
}

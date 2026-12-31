/*
 * The sidebar marks what is on, also by the part of the address after ? and #. A list writes those with
 * replaceState, which nothing hears of, so whoever writes them says so here.
 */
const EVENT = "plain:address";

export const sayAddress = () => window.dispatchEvent(new Event(EVENT));

export function onAddress(listener: () => void) {
  const events = [EVENT, "hashchange", "popstate"];
  for (const name of events) window.addEventListener(name, listener);
  return () => {
    for (const name of events) window.removeEventListener(name, listener);
  };
}

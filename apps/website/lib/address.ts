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

/**
 * The list something is open over, while the address is the one of what is open. item-cards.tsx writes it on <html> and
 * sends the event itself: with an import of this file there, the build cuts the code of the app shell in two, and every page gets 1.5 KB heavier.
 */
export const listNow = () => document.documentElement.dataset.over;

/**
 * A press on a link to the page you are on changes only what comes after ? or #. Next would say nothing of a #, so the
 * list on the page would not hear of it. This goes in the `onClick` of such a link, and answers whether it did it.
 */
export function stay(event: React.MouseEvent<HTMLAnchorElement>) {
  const to = new URL(event.currentTarget.href);
  /* A picked icon writes itself into the address, and that is still the page of the icons. */
  const here = window.location.pathname;
  const same = to.pathname === here || (to.pathname === "/icons" && here.startsWith("/icons/"));
  if (!same || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  event.preventDefault();
  /* A kind of icon keeps the pick. "Icons" itself starts over. */
  if (to.pathname !== here && to.hash) to.pathname = here;
  window.history.pushState(null, "", to);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  return true;
}

/*
 * Whether the sidebar of the docs and of the icons is collapsed to its icons. It lives in localStorage, so it stays
 * from page to page and after a reload.
 *
 * It is on <html> as data-rail, which both frames read for their width (app/site.css).
 * RAIL_SCRIPT sets it in <head>, or a collapsed sidebar would show open and then snap shut.
 */
const RAIL_KEY = "plain-rail";

export const RAIL_SCRIPT = `(function(){try{if(localStorage.getItem(${JSON.stringify(RAIL_KEY)})==="closed")document.documentElement.dataset.rail="closed"}catch(e){}})()`;

const listeners = new Set<() => void>();

export const getRail = () => document.documentElement.dataset.rail === "closed";
export const getServerRail = () => false;

export function setRail(closed: boolean) {
  if (closed) document.documentElement.dataset.rail = "closed";
  else delete document.documentElement.dataset.rail;
  try {
    localStorage.setItem(RAIL_KEY, closed ? "closed" : "open");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function subscribeRail(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

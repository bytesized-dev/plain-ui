import { readFileSync } from "node:fs";

import { COMPONENTS } from "@/lib/catalog";
import { SCREENS } from "@/lib/screens";

import { ownChange, touched, touchedDemo } from "./changed";

/** `later` is a page the scan for accessibility leaves out, such as a step after the first one. */
export type Opened = { name: string; path: string; later?: boolean };

/** The lists of the preview app that the change reaches. */
export const LISTS: Opened[] = ["/", "/icons"]
  .filter(touched)
  .map((path) => ({ name: path, path }));

/** The page of every component a change reaches, with its live demo and examples. All of them at night. */
export const COMPONENT_PAGES: Opened[] = COMPONENTS.filter(({ name }) => touchedDemo(name)).map(({ name }) => ({ name, path: `/components/${name}`, later: true }));

/** The steps or views the menu on a demo lists, read from its source so that a new one is never forgotten. */
function views(screen: string) {
  const source = readFileSync(`docs/screen-demos/${screen}.tsx`, "utf8");
  const list = source.match(/^const (STEPS|VIEWS)\b[^=]*= \[\n([\s\S]*?)^\]/m);
  if (!list) return [];
  const values = [...list[2].matchAll(/^ {2}\{ value: "([^"]+)"/gm)].map((match) => match[1]);
  if (!values.length) throw new Error(`Can't read the steps of ${screen}. Its demo no longer looks the way e2e/pages.ts expects`);
  return values.map((value) => `?${list[1] === "STEPS" ? "step" : "view"}=${value}`);
}

/** Every screen the change reaches on its first page, and every other step or view when its own code changed. */
export const SCREEN_VIEWS: Opened[] = SCREENS.filter(({ name }) => touched(`/view/${name}`)).flatMap(({ name }) => {
  const [first = "", ...rest] = views(name);
  return [first, ...(ownChange(name) ? rest : [])].map((query) => ({ name: name + query, path: `/view/${name}${query}`, later: query !== first }));
});

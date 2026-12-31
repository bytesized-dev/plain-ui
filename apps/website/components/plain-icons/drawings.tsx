"use client";

/*
 * The drawings of the icons on the wall. They are data, so the page needs the code of no icon, and
 * they come by category as someone gets near them. Only the ones near the window are drawn.
 */
import { createContext, memo, startTransition, useCallback, useContext, useEffect, useRef, useState } from "react";

import type { Outline } from "@/components/docs/icon-outlines";
import { Icon, type IconProps } from "@/components/icons/icon";

import { TOGETHER } from "./types";

export type Drawings = Record<string, Outline>;
export const DrawingsContext = createContext<Drawings>({});

/* Loading another category must not repaint every visible icon during a press. */
const VisibleIcon = memo(Icon);

/** One icon by name. Its place stays empty until its drawing is here. */
export function Drawing({ name, ...props }: IconProps & { name: string }) {
  const drawing = useContext(DrawingsContext)[name];
  return drawing ? <VisibleIcon {...drawing} {...props} /> : null;
}

/* Far enough ahead that a normal scroll never meets an empty place. Places are watched by the first of a few, which is the last to come on the way up, so there it is further. */
export const AHEAD = "1200px 0px 900px";

/* Glass is up to a hundred elements an icon, so only the ones near the window are drawn. One observer watches the first place of each few, and tells all of them. */
type Few = { /** Not known until the browser says so. */ near?: boolean; tell: Set<(near: boolean) => void> };
const fews = new Map<string, Few>();
const watched = new WeakMap<Element, Few>();
let watcher: IntersectionObserver | undefined;

function onSight(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting } of entries) {
    const few = watched.get(target);
    if (!few) continue;
    few.near = isIntersecting;
    few.tell.forEach((tell) => tell(isIntersecting));
  }
}

function watch(id: string, place: Element | null, tell: (near: boolean) => void) {
  const few: Few = fews.get(id) ?? { tell: new Set() };
  fews.set(id, few);
  few.tell.add(tell);
  if (place) {
    watcher ??= new IntersectionObserver(onSight, { rootMargin: AHEAD });
    watched.set(place, few);
    watcher.observe(place);
  } else if (few.near !== undefined) tell(few.near);
  return () => {
    few.tell.delete(tell);
    if (!few.tell.size) fews.delete(id);
    if (!place) return;
    few.near = undefined;
    watched.delete(place);
    watcher?.unobserve(place);
  };
}

/** The drawing in a place on the wall, there while the place is near the window, or `always`. The place has a size of its own, so nothing moves. `at` is where it is in its group. */
export function NearDrawing({ always, group, at, ...props }: React.ComponentProps<typeof Drawing> & { always: boolean; group: string; at: number }) {
  const place = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const few = `${group} ${Math.floor(at / TOGETHER)}`;
  const first = at % TOGETHER === 0;
  useEffect(() => watch(few, first ? place.current : null, setNear), [few, first]);
  return (
    <span ref={place} className="grid size-full place-items-center">
      {(near || always) && <Drawing {...props} />}
    </span>
  );
}

/* What was asked for, by category. It outlives the page, so coming back asks for nothing again. */
const asking = new Map<string, Promise<Drawings>>();

/* A connection that drops is tried twice more, a little later each time. */
export async function fetchJson<T>(address: string, waits = [1000, 4000]): Promise<T> {
  try {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`${address} did not load`);
    return await response.json();
  } catch (error) {
    const [wait, ...rest] = waits;
    if (!wait) throw error;
    await new Promise((done) => setTimeout(done, wait));
    return fetchJson(address, rest);
  }
}

function ask(category: string) {
  const known = asking.get(category);
  if (known) return known;
  const answer = fetchJson<Drawings>(`/api/icons/${category}`);
  asking.set(category, answer);
  /* One that failed is asked for again the next time it is needed. */
  answer.catch(() => asking.delete(category));
  return answer;
}

/** The drawings that came with the page, and a way to load those of a category. */
export function useDrawings(first: Drawings) {
  const [drawings, setDrawings] = useState(first);
  const need = useCallback((category: string) => {
    ask(category).then(
      (more) => startTransition(() => setDrawings((now) => (Object.keys(more).every((name) => name in now) ? now : { ...now, ...more }))),
      () => {},
    );
  }, []);
  return [drawings, need] as const;
}

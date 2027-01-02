"use client";

import { useEffect, useRef, useState } from "react";

/* A page that was opened from a list may be left with Back to another one of it. */
import "../item/steps";
import { hasKeptPlace } from "../keep-place";
import type MoreList from "./more-list";
import type { MoreListProps } from "./more-list";

/* Once it is here it is drawn at once, so that Back finds the page as long as it was. */
let here: typeof MoreList | undefined;
let coming: Promise<typeof MoreList | undefined> | undefined;
const bring = () =>
  (coming ??= import("./more-list").then(
    (file) => (here = file.default),
    () => (coming = undefined),
  ));

/** How far ahead of the window it is asked for. */
const AHEAD = "1600px";

/** The list under something that is open. Its code comes when someone gets near it, so what is above is there as soon as before. */
export function MoreLater(props: MoreListProps) {
  const place = useRef<HTMLDivElement>(null);
  const [{ List }, setList] = useState(() => ({ List: here }));
  const { within } = props;
  useEffect(() => {
    if (List) return;
    let gone = false;
    const load = () => void bring().then((List) => List && !gone && setList({ List }));
    /* Someone was further down before a reload, and the page has to be as long as it was. */
    if (!within && hasKeptPlace()) return load();
    const near = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && load(), { root: place.current!.closest('[data-item-view="open"]'), rootMargin: `0px 0px ${AHEAD}` });
    near.observe(place.current!);
    return () => {
      gone = true;
      near.disconnect();
    };
  }, [List, within]);
  return List ? <List {...props} /> : <div ref={place} aria-hidden="true" className="h-[70vh]" />;
}

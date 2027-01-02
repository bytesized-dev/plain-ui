"use client";

import { useEffect, useRef, useState } from "react";

import { passedItem } from "../item/item-cards";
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
  const { href, within } = props;
  useEffect(() => {
    if (List) return;
    let gone = false;
    const load = () => void bring().then((List) => List && !gone && setList({ List }));
    /* A long way back can lead to something that was opened from this list. */
    if (!within && passedItem(window.location.pathname) && window.location.pathname !== href) return load();
    const near = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && load(), { root: place.current!.closest('[data-item-view="open"]'), rootMargin: `0px 0px ${AHEAD}` });
    near.observe(place.current!);
    return () => {
      gone = true;
      near.disconnect();
    };
  }, [List, href, within]);
  return List ? <List {...props} /> : <div ref={place} aria-hidden="true" className="h-[70vh]" />;
}

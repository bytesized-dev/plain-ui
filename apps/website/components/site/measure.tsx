"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { measure } from "@/lib/note";

/** Counts pages and errors (docs/MEASURING.md). It loads when the page is done and the browser has nothing else to do, so no page waits for it. */
export function Measure() {
  const path = usePathname();
  const [ready, setReady] = useState<Awaited<ReturnType<typeof measure>>>();

  useEffect(() => {
    let stop: (() => void) | undefined;
    let over = false;
    const start = () =>
      void measure().then((sender) => {
        if (over || !sender) return;
        stop = sender.listen();
        setReady(sender);
      });
    /* Safari has no requestIdleCallback. */
    const later = () => ("requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1000));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      over = true;
      window.removeEventListener("load", later);
      stop?.();
    };
  }, []);

  /* Someone can go on before it has loaded. The page they came to, and its campaign, still count first. */
  const waiting = useRef<[path: string, search: string][]>([]);
  useEffect(() => {
    if (waiting.current.at(-1)?.[0] !== path) waiting.current.push([path, window.location.search]);
    if (!ready) return;
    for (const [one, search] of waiting.current) ready.sendPage(one, search);
    waiting.current = [];
  }, [ready, path]);

  return null;
}

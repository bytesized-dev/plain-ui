"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(changed: () => void) {
  const query = matchMedia(QUERY);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
}

/** True for people who ask for less motion. Nothing may move by itself for them. */
export const useLessMotion = () => useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);

/** True while the element is in the window, so nothing moves where nobody looks. It is never there while it is hidden. */
export function useSeen<T extends Element>(amount = 0.3) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: amount });
    watch.observe(el);
    return () => watch.disconnect();
  }, [amount]);
  return [ref, seen] as const;
}

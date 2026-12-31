"use client";

import { useEffect, useRef } from "react";

/** Cards that pile up while the page scrolls. The ones under the last get smaller and darker, a little for each card on them. */
export function Stack({ children }: { children: React.ReactNode }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const items = [...list.current!.children] as HTMLElement[];
    let frame = 0;
    const read = () => {
      frame = 0;
      const tops = items.map((one) => one.getBoundingClientRect().top);
      items.forEach((one, n) => {
        const covered = tops.slice(n + 1).reduce((sum, top, k) => sum + Math.max(0, Math.min(1, 1 - (top - tops[n] - 18 * (k + 1)) / one.offsetHeight)), 0);
        one.style.setProperty("--covered", covered.toFixed(3));
      });
    };
    const ask = () => (frame ||= requestAnimationFrame(read));
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);
  return (
    <ol ref={list} className="grid gap-4">
      {children}
    </ol>
  );
}

"use client";

import { useEffect, useRef } from "react";

const NAME = [..."Plain UI"];

/** Our name at the very end, as large as the sheet. Its letters come up one after the other, each time someone gets there. */
export function EndName() {
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = box.current!;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio > 0.3) el.dataset.in = "";
      else if (!entry.isIntersecting) delete el.dataset.in;
    }, { threshold: [0, 0.31] });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <p ref={box} aria-hidden className="ld-end-name">
      {NAME.map((letter, n) => (
        <span key={n} style={{ "--n": n } as React.CSSProperties}>
          {letter}
        </span>
      ))}
    </p>
  );
}

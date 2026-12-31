"use client";

import { useEffect, useRef } from "react";

import { useLessMotion } from "@/components/site/seen";

import { prism } from "./prism";
import { whenNear } from "./when-near";

/** The price of the free kit, large enough to fill the page, and a piece of glass over it that follows the mouse. A press makes it the next shape. */
export function Zero() {
  const box = useRef<HTMLButtonElement>(null);
  const sum = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useLessMotion();
  useEffect(() => whenNear(box.current!, () => prism(box.current!, sum.current!, canvas.current!, still)), [still]);
  return (
    <button ref={box} type="button" aria-label="$0. Change the glass" className="ld-zero focus-ring">
      <span ref={sum} aria-hidden className="ld-sum">
        $0
      </span>
      <canvas ref={canvas} aria-hidden className="ld-prism" />
    </button>
  );
}

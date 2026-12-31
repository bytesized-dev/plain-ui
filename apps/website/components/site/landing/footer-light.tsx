"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useLessMotion } from "@/components/site/seen";

import { makeBeam } from "./beam";

/** The light of the hero once more: it falls from the last command of the page onto the footer. It starts when someone gets there. */
export function FooterLight() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useLessMotion();
  /* The footer stays from page to page, and each page has a command of its own. */
  const path = usePathname();
  useEffect(() => {
    const el = canvas.current!;
    const target = el.closest("footer")!.querySelector("[data-lit-top]")!;
    /* A page that someone left is still there, unseen. */
    const source = [...document.querySelectorAll("[data-beam-end]")].find((one) => !one.closest('[style*="display: none"]'));
    if (!source) return;
    const root = document.documentElement;
    let beam: ReturnType<typeof makeBeam> | undefined;
    const day = () => {
      beam?.set({ day: !root.classList.contains("dark"), calm: still });
      beam?.measure();
    };
    const start = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        start.disconnect();
        beam = makeBeam(el, { source: () => source, target, words: [...source.closest("section")!.querySelectorAll("[data-end-words]")], beside: true, onLand: () => {}, onPlain: () => {} });
        day();
      },
      /* Also when the command is already above the window: someone can jump straight to the end. */
      { rootMargin: "100000px 0px -12% 0px" },
    );
    start.observe(source);
    const mode = new MutationObserver(day);
    mode.observe(root, { attributeFilter: ["class", "data-member"] });
    return () => {
      start.disconnect();
      mode.disconnect();
      beam?.stop();
    };
  }, [still, path]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-[460px] bottom-0 overflow-hidden">
      <canvas ref={canvas} className="absolute inset-0 size-full text-brand" />
    </div>
  );
}

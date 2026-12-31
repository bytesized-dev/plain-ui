"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Demo } from "./demos";

/*
 * A demo that loads when its card comes near the window. The components page
 * has dozens of them, and loading all of them at once is more code than the rest
 * of the site. `now` draws it on the server, for the cards people see first.
 */
export function NearDemo({ name, now = false }: { name: string; now?: boolean }) {
  const [near, setNear] = useState(now);
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = mark.current?.parentElement;
    if (near || !box) return;
    const seen = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "600px 0px" });
    seen.observe(box);
    return () => seen.disconnect();
  }, [near]);

  return near ? <Demo name={name} /> : <span ref={mark} hidden />;
}

/*
 * The stage of a card. The demo on it is only to look at there, and works once its card is opened. It is the
 * same node in both places, so what is handled here holds in the view too: a sample link goes nowhere, and Tab
 * leaves the code editor.
 */
export function CardStage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      onClick={(event) => (event.target as Element).closest('a[href="#"]') && event.preventDefault()}
      onKeyDownCapture={(event) => event.key === "Tab" && (event.target as Element).closest("[data-slot=code-editor]") && event.stopPropagation()}
      className={cn("**:overscroll-auto", className)}
    >
      {children}
    </div>
  );
}

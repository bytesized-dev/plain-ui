"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export type Pick = { name: string; title: string; small: string; large: string };

/** One gradient fills the card, and the small ones on it change it. */
export function GradientPick({ picks }: { picks: Pick[] }) {
  const [at, setAt] = useState(0);
  return (
    <>
      <div aria-hidden className="absolute inset-0 -z-1">
        {/* The small copy is there first, so a press never shows an empty card. */}
        {/* eslint-disable-next-line shadcn/no-inline-styles -- the picture of one gradient */}
        <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${picks[at].small})` }} />
        {/* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */}
        <img key={at} src={picks[at].large} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full animate-in object-cover duration-500 fade-in motion-reduce:animate-none" />
        <span className="absolute inset-0 bg-linear-to-b from-black/50 via-transparent to-black/25" />
      </div>
      <div role="group" aria-label="Gradient to show" className="mt-auto flex gap-1.5">
        {picks.map((one, n) => (
          // eslint-disable-next-line shadcn/no-inline-styles -- the picture of one gradient
          <button key={one.name} type="button" aria-pressed={n === at} aria-label={one.title} data-tip={one.title} onClick={() => setAt(n)} className={cn("h-10 min-w-0 flex-1 cursor-pointer rounded-lg border-2 bg-cover bg-center transition-[border-color,scale] active:scale-[0.97] focus-ring", n === at ? "border-white" : "border-white/20 hover:border-white/60")} style={{ backgroundImage: `url(${one.small})` }} />
        ))}
      </div>
    </>
  );
}

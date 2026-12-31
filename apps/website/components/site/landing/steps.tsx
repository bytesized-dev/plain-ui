"use client";

import { useEffect, useState } from "react";

import { useLessMotion, useSeen } from "@/components/site/seen";
import type { Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

export type Step = { name: string; /** What someone does there. */ line: string; wide: Mode; phone: Mode };
type Mode = { light: Picture; dark: Picture };

/** How long a step stays, and how long one that somebody picked does. */
const STAY = 3000;
const PICKED = 9000;

/** One app, step by step: the names on the left, and the page of the picked one on the right, on a computer and on a phone. It goes on by itself. */
export function Steps({ steps, children }: { steps: Step[]; /** The title over the names. */ children: React.ReactNode }) {
  const [{ at, old, stay }, go] = useState<{ at: number; old?: number; stay: number }>({ at: 0, stay: STAY });
  const [box, seen] = useSeen<HTMLDivElement>(0.35);
  const still = useLessMotion();
  useEffect(() => {
    if (!seen || still) return;
    const timer = setTimeout(() => go({ at: (at + 1) % steps.length, old: at, stay: STAY }), stay);
    return () => clearTimeout(timer);
  }, [seen, still, at, stay, steps.length]);
  const next = (at + 1) % steps.length;
  return (
    <div ref={box} className="grid grid-cols-[minmax(0,1fr)] lg:h-[470px] lg:grid-cols-[minmax(0,1fr)_minmax(0,2.15fr)] lg:gap-10">
      <div className="flex flex-col p-6 sm:p-7 lg:pr-0">
        {children}
        <ol className="mt-6 flex gap-1 max-lg:-mx-2 max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:mt-auto lg:flex-col lg:gap-0">
          {steps.map(({ name, line }, n) => (
            <li key={name} className="shrink-0">
              <button
                type="button"
                aria-pressed={n === at}
                onClick={() => go({ at: n, old: n === at ? undefined : at, stay: PICKED })}
                className={cn(
                  "group w-full cursor-pointer rounded-lg px-2 py-1 text-left text-[15px] leading-6 font-medium transition-colors duration-500 focus-ring lg:-ml-2",
                  n === at ? "text-ink" : "text-ink-2/65 hover:text-ink",
                )}
              >
                {name}
                <span className={cn("grid text-[13px] leading-5 font-normal tracking-normal text-ink-2 transition-[grid-template-rows,opacity] duration-500 ease-plain motion-reduce:transition-none max-lg:hidden", n === at ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
                  <span className="overflow-hidden">{line}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div aria-hidden className="relative h-[300px] overflow-hidden sm:h-[420px] lg:h-full">
        {steps.map((step, n) => {
          const show = n === at ? (old === undefined ? "now" : "come") : n === old ? "old" : n === next ? "next" : undefined;
          /* The next one is there before its turn, unseen, so its pictures are ready. */
          return (
            show && (
              <div key={step.name} data-show={show} className="ld-step">
                <Shot of={step.wide} sizes="(min-width: 1024px) 860px, 130vw" className="ld-step-wide" />
                <Shot of={step.phone} sizes="210px" className="ld-step-phone" />
              </div>
            )
          );
        })}
      </div>
    </div>
  );
}

function Shot({ of, sizes, className }: { of: Mode; sizes: string; className: string }) {
  return (["light", "dark"] as const).map((mode) => {
    const { src, srcSet, width, height } = of[mode];
    // eslint-disable-next-line @next/next/no-img-element -- made in the right sizes already
    return <img key={mode} src={src} srcSet={srcSet} sizes={sizes} width={width} height={height} alt="" loading="lazy" decoding="async" className={cn(className, mode === "light" ? "dark:hidden" : "hidden dark:block")} />;
  });
}

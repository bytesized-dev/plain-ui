"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { TITLE } from "@/components/site/landing/look";
import { useLessMotion, useSeen } from "@/components/site/seen";
import type { Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

export type Case = { /** On its button. */ name: string; /** The end of "What if". */ ends: string; href: string; picture: Picture; /** The part of the picture that matters: its left, top and width, in parts of the picture. */ crop?: [x: number, y: number, width: number] };

const STAY = 4200;

/** What goes wrong in a real product, as a question that changes, and the screen that answers it. */
export function WhatIf({ cases }: { cases: Case[] }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(false);
  const [held, setHeld] = useState(false);
  const [box, seen] = useSeen<HTMLDivElement>(0.5);
  const still = useLessMotion();
  const runs = seen && !still && !picked && !held;
  useEffect(() => {
    if (!runs) return;
    const timer = setTimeout(() => setAt((at + 1) % cases.length), STAY);
    return () => clearTimeout(timer);
  }, [runs, at, cases.length]);
  const now = cases[at];
  return (
    <div ref={box} data-tone={3} className="ld-way light sl-what" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="flex flex-col items-start lg:w-[38%]">
        <h2 className={cn(TITLE, "font-semibold max-lg:min-h-[2.2em]")}>
          What if{" "}
          <span key={at} className="sl-ends">
            {now.ends}
          </span>
        </h2>
        <p className="mt-2 text-[15px] font-medium opacity-75">Pro has the screen for it.</p>
        <div role="group" aria-label="What goes wrong" className="mt-6 flex flex-wrap gap-1.5 lg:mt-auto">
          {cases.map((one, n) => (
            <button
              key={one.name}
              type="button"
              aria-pressed={n === at}
              onClick={() => {
                setPicked(true);
                setAt(n);
              }}
              className={cn("h-9 cursor-pointer rounded-full px-3.5 text-[14px] font-medium transition-colors focus-ring", n === at ? "bg-(--on) text-white" : "bg-(--on)/8 hover:bg-(--on)/15")}
            >
              {one.name}
            </button>
          ))}
        </div>
      </div>
      <Link href={now.href} aria-label={`${now.name}: open the screen`} className="sl-case focus-ring">
        {cases.map((one, n) => {
          const [x, y, width] = one.crop ?? [0, 0, 1];
          const near = n === at || n === (at + 1) % cases.length;
          return (
            /* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */
            <img key={one.name} data-on={n === at || undefined} src={one.picture.src} width={one.picture.width} height={one.picture.height} alt="" loading={near && seen ? "eager" : "lazy"} decoding="async" style={{ width: `${100 / width}%`, translate: `${-x * 100}% ${-y * 100}%` }} />
          );
        })}
        <span className="sl-case-go">
          <ArrowRightIcon play="none" className="size-[18px]" />
        </span>
      </Link>
    </div>
  );
}

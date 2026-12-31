"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { HomeTitle } from "@/components/site/home-title";
import { useLessMotion } from "@/components/site/seen";
import { cn } from "@/lib/utils";

import { makeBeam } from "./beam";
import { Lit } from "./library-window";
import { GLASS, PILL_SMALL, SOLID } from "./look";

/** The button of the header the beam starts at: the one that shows. */
const from = () => [...document.querySelectorAll("[data-beam-from]")].find((one) => one.getClientRects().length);

/** The first view of the landing page: one line, two buttons, and a beam that falls from the header onto the library. */
export function LandingHero({ children, ...words }: { /** What is in the window the light falls on. */ children: React.ReactNode } & React.ComponentProps<typeof HomeTitle>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  const [plain, setPlain] = useState(false);
  const [card, setCard] = useState(true);
  const still = useLessMotion();
  const beam = useRef<ReturnType<typeof makeBeam>>(undefined);

  useEffect(() => {
    const section = canvas.current!.closest("section")!;
    const made = makeBeam(canvas.current!, {
      source: from,
      target: box.current!,
      shade: shade.current!,
      words: [...section.querySelectorAll("[data-words]")],
      onLand: () => setLit(true),
      onPlain: () => setPlain(true),
      onNoCard: () => setCard(false),
    });
    beam.current = made;
    const root = document.documentElement;
    const day = () => {
      made.set({ day: !root.classList.contains("dark") });
      made.measure();
    };
    const watch = new MutationObserver(day);
    watch.observe(root, { attributeFilter: ["class", "data-member", "data-offer-closed", "data-sale-over"] });
    day();
    void document.fonts.ready.then(made.measure);
    return () => {
      watch.disconnect();
      made.stop();
    };
  }, []);
  useEffect(() => beam.current?.set({ calm: still }), [still]);

  return (
    <section className="relative isolate px-4 sm:px-8 sm:pb-6" data-lit={lit || undefined}>
      {/* It starts at the top of the page, behind the offer and the header. */}
      <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 -top-[calc(var(--bar)+var(--offer))] -bottom-[200px] -z-10 overflow-hidden [mask-image:linear-gradient(black_calc(100%-420px),rgb(0_0_0/0.6)_calc(100%-270px),rgb(0_0_0/0.16)_calc(100%-110px),transparent)]", plain && "ld-plain-beam")}>
        <canvas ref={canvas} className="absolute inset-0 size-full text-brand" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-[calc(var(--bar)+var(--offer))] bottom-0 -z-10">
        <div ref={shade} className="ld-shade opacity-0" />
      </div>

      <div data-start className="mx-auto flex max-w-[1184px] flex-col items-center pt-[52px] text-center sm:pt-[72px] lg:items-start lg:text-left">
        <Link data-words href="/components#animated" className="inline-flex h-8 items-center gap-2 rounded-full border border-line bg-page/40 pr-3.5 pl-1 text-[12.5px] text-ink-2 transition-colors hover:text-ink focus-ring">
          <span className="grid h-6 place-items-center rounded-full bg-ink px-2.5 font-mono text-[9.5px] font-semibold tracking-[0.06em] text-page uppercase">New</span>
          <b className="font-medium text-ink">30 animated components</b>
        </Link>
        {/* As wide as its longest words, so the light beside it never moves when they change. */}
        <h1 data-words className="mt-5 w-full text-[min(6.7vw,48px)] leading-[1.12] font-medium tracking-[-0.04em] sm:mt-6 lg:w-[11.7em] lg:text-[min(4vw,52px)]">
          <span className="sr-only">Give your AI agent a finished app.</span>
          <HomeTitle {...words} />
        </h1>
        <p data-words className="mt-5 max-w-[470px] text-[15px] leading-[1.55] text-pretty text-ink-2 sm:text-[16.5px]">
          Apps, screens, blocks, components and icons in React, ready for your AI agent.
        </p>
        <div data-words className="mt-6 flex w-full max-w-[280px] flex-col gap-2.5 sm:mt-7 sm:w-fit sm:max-w-none sm:flex-row">
          <Link href="/screens" className={cn(PILL_SMALL, SOLID)}>
            Browse screens
            <ArrowRightIcon className="size-4" />
          </Link>
          <Link href="/pricing" className={cn(PILL_SMALL, GLASS)}>
            See pricing
          </Link>
        </div>
      </div>

      <div ref={box} className="ld-window relative mx-auto mt-12 flex aspect-[0.56] max-w-[1184px] flex-col overflow-hidden rounded-[12px] border border-line bg-surface sm:mt-20 sm:aspect-[1.52]">
        <Lit value={lit && card}>{children}</Lit>
      </div>
    </section>
  );
}

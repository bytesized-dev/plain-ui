"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { CheckIcon } from "@/components/icons/check";
import { ClaudeCodeIcon, CodexIcon, CursorIcon, GeminiIcon, VSCodeIcon } from "@/components/site/brand-icons";
import { CopyButton } from "@/components/ui/copy-button";
import type { Picture } from "@/lib/pro";
import { cn } from "@/lib/utils";

import { PlainMark } from "@/components/blocks/plain-mark";
import { useLessMotion, useSeen } from "./seen";

const LOGOS: Record<string, React.ComponentType<React.ComponentProps<"svg">>> = { "claude-code": ClaudeCodeIcon, codex: CodexIcon, "grok-build": CursorIcon, gemini: GeminiIcon, vscode: VSCodeIcon };

/* How long a name stays after a tap, in milliseconds. A finger can't rest on a logo as a mouse does. */
const TAPPED = 1600;

/** Pick an agent and copy the line that connects it. Its name shows over it for a mouse, the keyboard and a tap. */
export function AgentLine({ clients }: { clients: { id: string; label: string; code: string }[] }) {
  const [at, setAt] = useState(0);
  const [tapped, setTapped] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tap = (id: string) => {
    clearTimeout(timer.current);
    setTapped(id);
    timer.current = setTimeout(() => setTapped(undefined), TAPPED);
  };
  return (
    <div>
      <div role="group" aria-label="Agent" className="-ml-2 flex gap-1">
        {clients.map((one, n) => {
          const Logo = LOGOS[one.id];
          return (
            <button key={one.id} type="button" aria-label={one.label} aria-pressed={n === at} data-tapped={tapped === one.id || undefined} onClick={() => setAt(n)} onPointerUp={(e) => e.pointerType === "touch" && tap(one.id)} className="group relative grid size-11 place-items-center rounded-[12px] transition-colors focus-ring aria-pressed:bg-fill">
              <Logo className="size-[22px] opacity-50 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.18] group-hover:opacity-100 group-focus-visible:scale-[1.18] group-focus-visible:opacity-100 group-aria-pressed:opacity-100 group-data-tapped:scale-[1.18] motion-reduce:scale-100!" />
              {/* The look of the kit's tooltip, without its code: the button has the name already. */}
              <span aria-hidden className={cn("pointer-events-none absolute bottom-full left-1/2 z-10 mb-0.5 -translate-x-1/2 translate-y-1 rounded-lg bg-ink px-2.5 py-1.5 text-[12.5px] leading-tight font-medium whitespace-nowrap text-page opacity-0 shadow-(--elev-pop) transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-data-tapped:translate-y-0 group-data-tapped:opacity-100 motion-reduce:translate-y-0", n === 0 && "max-sm:left-2 max-sm:translate-x-0")}>
                {one.label}
              </span>
            </button>
          );
        })}
      </div>
      {/* As tall as the longest line, so nothing under it moves when the agent changes. */}
      <div className="mt-4 flex min-h-[92px] items-center gap-3 rounded-[20px] bg-fill p-3.5 pl-5">
        <code className="min-w-0 flex-1 font-mono text-[13px] leading-[1.65] wrap-anywhere">{clients[at].code}</code>
        <CopyButton value={clients[at].code} label={`Copy the command for ${clients[at].label}`} />
      </div>
      <p className="mt-4 text-[14px] text-ink-2">
        No agent?{" "}
        <Link href="/docs/installation" className="rounded-sm text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink focus-ring">
          Install by hand
        </Link>
      </p>
    </div>
  );
}

export type AgentAsk = { ask: string; item: string; found: Picture[] };

/* How long each step stays, in milliseconds: nothing yet, the request, the search, what it found, the finished answer, and fading away. */
const STAYS = [300, 1000, 1600, 1700, 4000, 600];
const DONE = 4;
const AWAY = 5;

/** A talk with an agent that uses Plain, with a new request each round. It goes on while someone can see it, and it is only for the eye. */
export function AgentTalk({ rounds }: { rounds: AgentAsk[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const still = useLessMotion();
  const [{ round, step }, setNow] = useState({ round: 0, step: 0 });
  useEffect(() => {
    if (!seen || still) return;
    const next = step === AWAY ? { round: (round + 1) % rounds.length, step: 0 } : { round, step: step + 1 };
    const timer = setTimeout(() => setNow(next), STAYS[step]);
    return () => clearTimeout(timer);
  }, [seen, still, round, step, rounds.length]);
  return (
    <div ref={ref} aria-hidden className="grid overflow-hidden rounded-card bg-fill p-5 text-[14px] sm:p-8 sm:text-[15px]">
      {/* All rounds lie on each other, so the box is as tall as the tallest and never changes. */}
      {rounds.map((one, n) => (
        <Round key={one.item} {...one} step={n !== round ? 0 : still ? DONE : step} near={n === round || n === (round + 1) % rounds.length} />
      ))}
    </div>
  );
}

/** One request and its answer. Its pictures come one round ahead, so they are there in time. */
function Round({ ask, item, found, step, near }: AgentAsk & { step: number; near: boolean }) {
  const part = (n: number) => cn("transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", step < n && "translate-y-3 opacity-0");
  const words = "col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none";
  /* It stays unseen until its next turn, so nothing of it comes back while its parts go back to the start. */
  return (
    <div className={cn("col-start-1 row-start-1 min-w-0", (step === 0 || step === AWAY) && "opacity-0", step === AWAY && "transition-opacity duration-500 motion-reduce:transition-none")}>
      <p className={cn("ml-auto w-fit max-w-[80%] rounded-2xl bg-raised px-4 py-2.5", part(1))}>{ask}</p>
      <div className={cn("mt-7 flex items-center gap-2.5 text-ink-2", part(2))}>
        <PlainMark className="size-[18px] text-ink" />
        <span className="grid">
          <span className={cn(words, step >= 3 && "opacity-0")}>
            <span className={cn(step === 2 && "home-look")}>Looking in Plain UI</span>
          </span>
          <span className={cn(words, step < 3 && "opacity-0")}>Found {found.length} screens</span>
        </span>
      </div>
      {/* The top of each one, so the answer under them fits in the window. */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {found.map((picture, n) => (
          <span key={picture.src} className={cn("h-[150px] overflow-hidden rounded-xl sm:h-[164px]", part(3))} style={{ transitionDelay: step === 3 ? `${n * 110}ms` : undefined }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */}
            {near && <img src={picture.src} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" className="block h-auto w-full" />}
          </span>
        ))}
      </div>
      <div className={cn("mt-6", part(4))}>
        <p className="font-mono text-[12px] wrap-anywhere text-ink-2 sm:text-[12.5px]">npx shadcn@latest add @plain-ui/{item}</p>
        <p className="mt-2.5 flex items-center gap-2">
          <CheckIcon play="none" className="size-4 shrink-0 text-brand" />
          <span className="min-w-0 truncate">
            Added <span className="font-mono text-[12px] sm:text-[13px]">components/screens/{item}.tsx</span>
          </span>
        </p>
      </div>
    </div>
  );
}

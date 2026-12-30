"use client"

import * as React from "react"

import { attempt } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { clamp, panel, play, Roll } from "@/lib/motion-parts"

/*
 * Job: see if a service is fast right now, and when it was not. One bar for each
 * check. A new one pushes in from the right and the rest make room. Under the
 * finger the large number becomes that check.
 */

export type ResponseCheck = { id: string; /** Milliseconds, or null when nothing answered. */ ms: number | null; when: string }
export type ResponseBarsLabels = { unit: string; now: string; down: string; check: string; chart: string; failed: string }

const LABELS: ResponseBarsLabels = { unit: "ms", now: "Now", down: "No answer", check: "Check now", chart: "Response times", failed: "The check did not run. Try again." }

type Props = Omit<React.ComponentProps<"section">, "children"> & {
  name: string
  checks: ResponseCheck[]
  /** From here on a check counts as slow. */
  slow?: number
  /** Checks once more and answers the new one. */
  onCheck?: () => ResponseCheck | { error: string } | Promise<ResponseCheck | { error: string }>
  labels?: Partial<ResponseBarsLabels>
}

const SHOWN = 32

export function ResponseBars({ name, checks: given, slow = 300, onCheck, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [more, setMore] = React.useState<ResponseCheck[]>([])
  const [at, setAt] = React.useState<number | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState("")
  const row = React.useRef<HTMLDivElement>(null)
  const checks = [...given, ...more].slice(-SHOWN)
  const last = checks.length - 1
  const shown = checks[at ?? last]
  const top = Math.max(slow, ...checks.map((c) => c.ms ?? 0))
  const tone = (c?: ResponseCheck) => (!c || c.ms === null ? "danger" : c.ms >= slow ? "warn" : "ok")
  const step = 100 / SHOWN

  /* Everything moves one place, and the new bar grows out of the floor. */
  const newest = more.at(-1)?.id
  React.useLayoutEffect(() => {
    if (!newest) return
    play(row.current, [{ transform: `translateX(${step}%)` }, { transform: "none" }], { duration: 420 })
    play(row.current?.lastElementChild?.firstElementChild, [{ transform: "scaleY(0)" }, { transform: "scaleY(1.12)", offset: 0.6 }, { transform: "scaleY(1)" }], { duration: 520, delay: 80, fill: "backwards", easing: "ease-out" })
  }, [newest, step])

  async function check() {
    if (busy || !onCheck) return
    setBusy(true)
    setProblem("")
    const answer = await attempt(() => onCheck() as never, words.failed)
    setBusy(false)
    if (!answer.ok) return setProblem(answer.message)
    setAt(null)
    setMore((all) => [...all, answer.value as unknown as ResponseCheck].slice(-SHOWN))
  }

  const find = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect()
    setAt(clamp(Math.floor(((event.clientX - box.left) / box.width) * checks.length), 0, last))
  }

  return (
    <section data-slot="response-bars" aria-label={name} className={cn(panel, "w-full max-w-[336px] rounded-[26px] p-5", className)} {...props}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[12px] text-ink-2">{name}</p>
          <p className="mt-2 flex h-12 items-baseline gap-1.5">
            {shown?.ms === null ? (
              <span className="text-[30px] leading-[48px] font-semibold tracking-[-0.04em] text-danger-ink">{words.down}</span>
            ) : (
              <>
                <span className="text-[48px] font-semibold tracking-[-0.055em]">
                  <Roll live={at !== null}>{String(shown?.ms ?? 0)}</Roll>
                </span>
                <span className="text-[15px] text-ink-2">{words.unit}</span>
              </>
            )}
          </p>
        </div>
        {onCheck && (
          <button type="button" onClick={check} aria-label={words.check} aria-disabled={busy || undefined} title={words.check} className="relative flex size-9 items-center justify-center rounded-full transition-colors hover:bg-fill focus-ring dark:hover:bg-raised">
            <span className={cn("absolute size-2.5 rounded-full", busy && "motion-safe:animate-ping", tone(checks[last]) === "ok" ? "bg-ok" : tone(checks[last]) === "warn" ? "bg-warn" : "bg-danger")} />
            <span className={cn("size-2.5 rounded-full", tone(checks[last]) === "ok" ? "bg-ok" : tone(checks[last]) === "warn" ? "bg-warn" : "bg-danger")} />
          </button>
        )}
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={words.chart}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at ?? last}
        aria-valuetext={`${shown?.when}: ${shown?.ms === null ? words.down : `${shown?.ms} ${words.unit}`}`}
        onPointerDown={find}
        onPointerMove={(event) => (event.pointerType === "mouse" || event.buttons) && find(event)}
        onPointerLeave={() => setAt(null)}
        onPointerUp={(event) => event.pointerType !== "mouse" && setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(event) => {
          const now = at ?? last
          const to = event.key === "ArrowLeft" ? now - 1 : event.key === "ArrowRight" ? now + 1 : event.key === "Home" ? 0 : event.key === "End" ? last : null
          if (to === null) return
          event.preventDefault()
          setAt(clamp(to, 0, last))
        }}
        className="mt-5 cursor-crosshair touch-pan-y overflow-hidden rounded-[6px] focus-ring"
      >
        <div ref={row} className="flex h-[76px] items-end">
          {checks.map((c, n) => (
            <span key={c.id} className="flex h-full shrink-0 items-end px-[1.5px]" style={{ width: `${100 / checks.length}%` }}>
              <span
                className={cn("w-full origin-bottom rounded-full transition-[opacity,background-color] duration-150", tone(c) === "ok" ? "bg-ink" : tone(c) === "warn" ? "bg-warn" : "bg-danger")}
                style={{ height: `${c.ms === null ? 100 : 10 + 90 * Math.sqrt(c.ms / top)}%`, opacity: at === null ? (tone(c) === "ok" ? 0.28 + 0.6 * (n / last) ** 2 : 1) : n === at ? 1 : 0.22 }}
              />
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 flex justify-between text-[12px] text-ink-2 tabular-nums">
        <span>{checks[0]?.when}</span>
        <span className={cn(problem && "text-danger-ink")}>{problem || (at === null || at === last ? words.now : shown?.when)}</span>
      </div>
    </section>
  )
}

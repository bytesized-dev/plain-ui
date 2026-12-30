"use client"

import * as React from "react"

import { MoonIcon } from "@/components/icons/moon"
import { SunIcon } from "@/components/icons/sun"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { Problem, useDrag } from "@/lib/motion-parts"

/*
 * Job: choose the hours when nothing may ring. The night is a piece of a clock
 * of 24 hours. Pull either end or turn the whole night. The middle is how long
 * it is quiet.
 */

export type QuietDialLabels = { from: string; to: string; quiet: string; failed: string }
const LABELS: QuietDialLabels = { from: "Quiet from", to: "Quiet until", quiet: "of quiet", failed: "Your quiet hours were not saved. Try again." }

type Props = Omit<React.ComponentProps<"section">, "children" | "onChange"> & {
  /** Minutes from midnight. */
  defaultFrom?: number
  defaultTo?: number
  onChange: (from: number, to: number) => SaveAnswer | Promise<SaveAnswer>
  /** In minutes. */
  step?: number
  labels?: Partial<QuietDialLabels>
}

const DAY = 1440
const SIZE = 268
const MID = SIZE / 2
const R = 105
const THICK = 44
const wrap = (n: number) => ((n % DAY) + DAY) % DAY
const spot = (minute: number, r = R) => {
  const a = (minute / DAY) * Math.PI * 2 - Math.PI / 2
  return { x: MID + Math.cos(a) * r, y: MID + Math.sin(a) * r }
}
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`
/* Always the same few stars, each at a minute of the night. */
const STARS = Array.from({ length: 40 }, (_, n) => ({ at: (n * 389) % DAY, r: R + ((n * 53) % 30) - 15, s: 0.6 + ((n * 7) % 5) * 0.22 }))

export function QuietDial({ defaultFrom = 22 * 60, defaultTo = 7 * 60, onChange, step = 15, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [night, setNight] = React.useState({ from: defaultFrom, to: defaultTo })
  const [held, setHeld] = React.useState<"from" | "to" | "all" | null>(null)
  const [problem, setProblem] = React.useState("")
  const saved = React.useRef(night)
  const now = React.useRef(night)
  const start = React.useRef({ at: 0, from: 0, to: 0, what: "all" as "from" | "to" | "all" })
  const uid = React.useId().replace(/[^\w-]/g, "")
  const long = wrap(night.to - night.from)

  const put = (next: { from: number; to: number }) => {
    now.current = next
    setNight(next)
  }
  async function save() {
    const next = now.current
    if (next.from === saved.current.from && next.to === saved.current.to) return
    setProblem("")
    const answer = await attempt(() => onChange(next.from, next.to), words.failed)
    if (answer.ok) saved.current = next
    else if (now.current === next) {
      put(saved.current)
      setProblem(answer.message)
    }
  }
  const snap = (m: number) => wrap(Math.round(m / step) * step)
  /* The night is never shorter than one hour, and leaves one hour of day. */
  const shift = (what: "from" | "to" | "all", by: number, base: { from: number; to: number }) => {
    const next = { from: what === "to" ? base.from : snap(base.from + by), to: what === "from" ? base.to : snap(base.to + by) }
    const size = wrap(next.to - next.from)
    if (size >= 60 && size <= DAY - 60) put(next)
  }
  const minute = (x: number, y: number) => wrap(((Math.atan2(y - MID, x - MID) + Math.PI / 2) / (Math.PI * 2)) * DAY)
  const apart = (a: number, b: number) => Math.min(wrap(a - b), wrap(b - a))

  const drag = useDrag({
    start: ({ x, y, box }) => {
      const k = SIZE / box.width
      const far = Math.hypot(x * k - MID, y * k - MID)
      if (far < R - THICK || far > R + THICK) return false
      const at = minute(x * k, y * k)
      const what = apart(at, night.from) < 60 ? "from" : apart(at, night.to) < 60 ? "to" : wrap(at - night.from) < long ? "all" : null
      if (!what) return false
      start.current = { at, ...night, what }
      setHeld(what)
    },
    move: ({ x, y, box }) => {
      const k = SIZE / box.width
      const s = start.current
      shift(s.what, wrap(minute(x * k, y * k) - s.at + DAY / 2) - DAY / 2, s)
    },
    end: () => {
      setHeld(null)
      void save()
    },
  })

  const a = spot(night.from)
  const b = spot(night.to)
  const arc = `M${a.x} ${a.y}A${R} ${R} 0 ${long > DAY / 2 ? 1 : 0} 1 ${b.x} ${b.y}`
  const knob = (what: "from" | "to") => {
    const p = what === "from" ? a : b
    const Icon = what === "from" ? MoonIcon : SunIcon
    return (
      <span
        role="slider"
        tabIndex={0}
        aria-label={what === "from" ? words.from : words.to}
        aria-valuemin={0}
        aria-valuemax={DAY - step}
        aria-valuenow={night[what]}
        aria-valuetext={clock(night[what])}
        onKeyDown={(event) => {
          const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 60, PageDown: -60 }[event.key]
          if (!by) return
          event.preventDefault()
          shift(what, by, now.current)
        }}
        onKeyUp={() => void save()}
        className={cn("absolute flex size-9 -translate-1/2 items-center justify-center rounded-full shadow-[0_2px_8px_rgb(0_0_0/0.35)] transition-[scale,background-color,color] duration-200 ease-spring focus-ring", held === what ? "scale-115 bg-brand text-white dark:text-black" : "bg-white text-black")}
        style={{ left: `${(p.x / SIZE) * 100}%`, top: `${(p.y / SIZE) * 100}%` }}
      >
        <Icon className="size-[18px]" />
      </span>
    )
  }

  return (
    <section data-slot="quiet-dial" className={cn("flex w-full flex-col items-center text-[13px]", className)} {...props}>
      <div {...drag} className={cn("relative aspect-square w-full touch-none select-none", held ? "cursor-grabbing" : "cursor-grab")} style={{ maxWidth: SIZE }}>
        <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full">
          <defs>
            <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={SIZE} height={SIZE}>
              <path d={arc} fill="none" stroke="#fff" strokeWidth={THICK} strokeLinecap="round" />
            </mask>
          </defs>
          <circle cx={MID} cy={MID} r={R} fill="none" strokeWidth={THICK} className="stroke-ink/7" />
          {Array.from({ length: 24 }, (_, h) => {
            const p = spot(h * 60, R - THICK / 2 - 9)
            const big = h % 6 === 0
            return big ? (
              <text key={h} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" className="fill-ink-2 text-[11px] font-medium tabular-nums">
                {h}
              </text>
            ) : (
              <circle key={h} cx={p.x} cy={p.y} r="1" className="fill-ink-3/60" />
            )
          })}
          <g mask={`url(#${uid}m)`}>
            <foreignObject width={SIZE} height={SIZE}>
              <div className="size-full bg-black dark:bg-[color-mix(in_oklab,var(--surface),var(--ink)_24%)]" />
            </foreignObject>
            {STARS.map((star) => {
              const p = spot(star.at, star.r)
              const dark = Math.max(0, 1 - Math.min(star.at, DAY - star.at) / 300)
              return dark ? <circle key={star.at} cx={p.x} cy={p.y} r={star.s} fill="#fff" opacity={dark * 0.9} /> : null
            })}
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-[34px] leading-none font-semibold tracking-[-0.045em] tabular-nums">
            {Math.floor(long / 60)}
            <span className="text-[17px] tracking-normal text-ink-2">h</span>
            {long % 60 ? (
              <>
                {" "}
                {long % 60}
                <span className="text-[17px] tracking-normal text-ink-2">m</span>
              </>
            ) : null}
          </p>
          <p className="mt-1.5 text-ink-2 tabular-nums">
            {clock(night.from)} to {clock(night.to)}
          </p>
        </div>
        {knob("from")}
        {knob("to")}
      </div>
      <Problem className={problem ? "pt-3" : ""}>{problem}</Problem>
    </section>
  )
}

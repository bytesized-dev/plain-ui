"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { clamp, panel, Problem, useDrag } from "@/lib/motion-parts"

/*
 * Job: set when you are open, for a whole week, without seven pairs of menus.
 * Each day is a bar of time. Pull an end, move the whole bar, or press the
 * letter to close. A closed day draws its bar in to a dot.
 */

export type OpenDay = { /** Hours from midnight, such as 9.5. */ from: number; to: number; open: boolean }
export type OpenHoursLabels = { days: string[]; opens: (day: string) => string; closes: (day: string) => string; toggle: (day: string) => string; closed: string; total: string; failed: string }

const LABELS: OpenHoursLabels = {
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  opens: (d) => `${d} opens`,
  closes: (d) => `${d} closes`,
  toggle: (d) => `Open on ${d}`,
  closed: "Closed",
  total: "a week",
  failed: "Your hours were not saved. Try again.",
}

type Props = Omit<React.ComponentProps<"section">, "children" | "onChange" | "defaultValue"> & {
  /** Seven days, Monday first. */
  defaultValue: OpenDay[]
  onChange: (days: OpenDay[]) => SaveAnswer | Promise<SaveAnswer>
  /** The hours the bars run between. */
  from?: number
  to?: number
  /** In hours. */
  step?: number
  labels?: Partial<OpenHoursLabels>
}

const clock = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`

export function OpenHours({ defaultValue, onChange, from = 6, to = 24, step = 0.5, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [days, setDays] = React.useState(defaultValue)
  const [problem, setProblem] = React.useState("")
  const saved = React.useRef(defaultValue)
  const turn = React.useRef(0)

  async function save(next: OpenDay[]) {
    if (next.every((d, n) => d.from === saved.current[n].from && d.to === saved.current[n].to && d.open === saved.current[n].open)) return
    const my = ++turn.current
    setProblem("")
    const answer = await attempt(() => onChange(next), words.failed)
    if (answer.ok) saved.current = next
    else if (turn.current === my) {
      setDays(saved.current)
      setProblem(answer.message)
    }
  }
  const change = (n: number, part: Partial<OpenDay>, done?: boolean) => {
    const next = days.map((d, i) => (i === n ? { ...d, ...part } : d))
    setDays(next)
    if (done) void save(next)
  }
  const total = days.reduce((sum, d) => sum + (d.open ? d.to - d.from : 0), 0)

  return (
    <section data-slot="open-hours" className={cn(panel, "w-full max-w-[344px] rounded-[26px] p-4", className)} {...props}>
      <p className="flex items-baseline gap-1.5 px-1 pb-3">
        <span className="text-[34px] leading-none font-semibold tracking-[-0.045em] tabular-nums">{total % 1 ? total.toFixed(1) : total}h</span>
        <span className="text-ink-2">{words.total}</span>
      </p>
      <div className="space-y-1">
        {days.map((day, n) => (
          <Row key={n} day={day} name={words.days[n]} words={words} from={from} to={to} step={step} onMove={(part) => change(n, part)} onDone={() => void save(days)} onSet={(part) => change(n, part, true)} />
        ))}
      </div>
      <Problem className={problem ? "px-1 pt-3" : ""}>{problem}</Problem>
    </section>
  )
}

function Row({ day, name, words, from, to, step, onMove, onDone, onSet }: { day: OpenDay; name: string; words: OpenHoursLabels; from: number; to: number; step: number; onMove: (part: Partial<OpenDay>) => void; onDone: () => void; onSet: (part: Partial<OpenDay>) => void }) {
  const track = React.useRef<HTMLDivElement>(null)
  const start = React.useRef({ from: day.from, to: day.to, what: "all" as "all" | "from" | "to" })
  const [held, setHeld] = React.useState<"all" | "from" | "to" | null>(null)
  const span = to - from
  const snap = (h: number) => Math.round(h / step) * step
  const pct = (h: number) => ((h - from) / span) * 100

  const drag = useDrag({
    start: ({ x, box }) => {
      if (!day.open) return false
      /* Near an end it takes that end. A finger needs more room than a mouse. */
      const near = Math.min(26, box.width / 3)
      const what = x < near ? "from" : x > box.width - near ? "to" : "all"
      start.current = { from: day.from, to: day.to, what }
      setHeld(what)
    },
    move: ({ dx }) => {
      const s = start.current
      const by = (dx / (track.current?.clientWidth || 1)) * span
      if (s.what === "from") onMove({ from: clamp(snap(s.from + by), from, day.to - 1) })
      else if (s.what === "to") onMove({ to: clamp(snap(s.to + by), day.from + 1, to) })
      else {
        const at = clamp(snap(s.from + by), from, to - (s.to - s.from))
        onMove({ from: at, to: at + (s.to - s.from) })
      }
    },
    end: () => {
      setHeld(null)
      onDone()
    },
  })
  const key = (what: "from" | "to") => (event: React.KeyboardEvent) => {
    const by = event.key === "ArrowRight" || event.key === "ArrowUp" ? step : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -step : 0
    if (!by) return
    event.preventDefault()
    onSet(what === "from" ? { from: clamp(day.from + by, from, day.to - 1) } : { to: clamp(day.to + by, day.from + 1, to) })
  }
  const grip = (what: "from" | "to") => (
    <span
      role="slider"
      tabIndex={day.open ? 0 : -1}
      aria-label={what === "from" ? words.opens(name) : words.closes(name)}
      aria-valuemin={what === "from" ? from : day.from + 1}
      aria-valuemax={what === "from" ? day.to - 1 : to}
      aria-valuenow={day[what]}
      aria-valuetext={clock(day[what])}
      onKeyDown={key(what)}
      className={cn("absolute inset-y-0 flex w-3.5 items-center justify-center rounded-full outline-none after:h-3 after:w-[3px] after:rounded-full after:bg-current/35 after:transition-[height,background-color] after:duration-200 hover:after:h-4 focus-visible:after:h-5 focus-visible:after:bg-current", what === "from" ? "left-0.5" : "right-0.5", held === what && "after:h-4.5 after:bg-current")}
    />
  )
  const short = day.to - day.from < 7

  return (
    <div className="flex h-9 items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={day.open}
        aria-label={words.toggle(name)}
        onClick={() => onSet({ open: !day.open })}
        className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold transition-[background-color,color,scale] duration-300 ease-spring focus-ring active:scale-90", day.open ? "bg-fill text-ink dark:bg-raised" : "text-ink-3")}
      >
        {name.slice(0, 1)}
      </button>
      <div ref={track} className="relative h-8 flex-1">
        <div
          {...drag}
          className={cn(
            "absolute inset-y-0 flex touch-none items-center overflow-hidden rounded-full select-none has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand",
            held ? "z-10" : "transition-[left,width,top,bottom,background-color] duration-[440ms] ease-spring motion-reduce:transition-none",
            day.open ? cn(held ? "bg-brand text-white dark:text-black" : "bg-ink/9 text-ink dark:bg-ink/14", held === "all" ? "cursor-grabbing" : "cursor-grab") : "bg-ink-3/40"
          )}
          style={day.open ? { left: `${pct(day.from)}%`, width: `${pct(day.to) - pct(day.from)}%` } : { left: `${pct((day.from + day.to) / 2)}%`, width: 6, top: 13, bottom: 13 }}
        >
          <span className={cn("relative flex w-full justify-between px-[18px] text-[12px] font-medium tabular-nums transition-opacity duration-200", !day.open && "opacity-0", short && "justify-center")}>
            <span className={cn(short && held === "to" && "hidden", short && !held && "hidden")}>{clock(day.from)}</span>
            {short && !held ? <span>{`${day.to - day.from}h`}</span> : <span className={cn(short && held !== "to" && "hidden")}>{clock(day.to)}</span>}
          </span>
          {day.open && grip("from")}
          {day.open && grip("to")}
        </div>
        <span className={cn("pointer-events-none absolute inset-y-0 right-1 flex items-center text-[12px] text-ink-3 transition-opacity duration-300", day.open && "opacity-0")} aria-hidden>
          {words.closed}
        </span>
      </div>
    </div>
  )
}

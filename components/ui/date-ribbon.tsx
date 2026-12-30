"use client"

import * as React from "react"

import { ChevronLeftIcon } from "@/components/icons/chevron-left"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import { cn } from "@/lib/utils"

import { clamp, panel, Roll, Said, Swap, useDrag, useWidth } from "@/lib/motion-parts"

/*
 * Job: choose a stay. One ribbon runs from the first night to the last. Pull it
 * from day to day and it stretches over the end of a week onto the next one.
 */

export type DateRibbonLabels = { nights: (n: number) => string; before: string; after: string; calendar: string }
const LABELS: DateRibbonLabels = { nights: (n) => (n === 1 ? "night" : "nights"), before: "Month before", after: "Month after", calendar: "Choose the first and last day" }

type Props = Omit<React.ComponentProps<"section">, "children" | "onChange" | "defaultValue"> & {
  /** Days as "2027-01-14". */
  defaultValue: { from: string; to: string }
  onChange?: (stay: { from: string; to: string }) => void
  /** Days that can't be in a stay. */
  taken?: string[]
  /** The first day that can be picked. */
  min?: string
  /** For one night, already written as money, such as (n) => "$420". */
  total?: (nights: number) => string
  locale?: string
  labels?: Partial<DateRibbonLabels>
}

const MS = 86_400_000
const num = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / MS)
const iso = (n: number) => new Date(n * MS).toISOString().slice(0, 10)
const ROW = 42

export function DateRibbon({ defaultValue, onChange, taken = [], min, total, locale = "en-US", labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [stay, setStay] = React.useState({ from: num(defaultValue.from), to: num(defaultValue.to) })
  const [month, setMonth] = React.useState(() => defaultValue.from.slice(0, 7))
  const [eye, setEye] = React.useState(num(defaultValue.to))
  const [held, setHeld] = React.useState(false)
  const [box, width] = useWidth<HTMLDivElement>(308)
  const grid = React.useRef<HTMLDivElement>(null)
  const fixed = React.useRef(0)
  const now = React.useRef(stay)
  const cell = width / 7

  const [year, mon] = month.split("-").map(Number)
  const first = Date.UTC(year, mon - 1, 1) / MS
  const lead = (new Date(first * MS).getUTCDay() + 6) % 7
  const start = first - lead
  const count = new Date(Date.UTC(year, mon, 0)).getUTCDate()
  const weeks = Math.ceil((lead + count) / 7)
  const blocked = new Set(taken.map(num))
  const free = (n: number) => !blocked.has(n) && (!min || n >= num(min))
  const say = (n: number, how: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...how }).format(n * MS)
  const nights = stay.to - stay.from

  const put = (a: number, b: number) => {
    /* It stops in front of a day that is taken. */
    const way = Math.sign(b - a) || 1
    let end = a
    while (end !== b && free(end + way)) end += way
    const next = { from: Math.min(a, end), to: Math.max(a, end) }
    if (next.from === now.current.from && next.to === now.current.to) return
    now.current = next
    setStay(next)
    onChange?.({ from: iso(next.from), to: iso(next.to) })
  }
  const at = (x: number, y: number) => clamp(start + clamp(Math.floor(y / ROW), 0, weeks - 1) * 7 + clamp(Math.floor(x / cell), 0, 6), first, first + count - 1)
  const drag = useDrag({
    start: ({ x, y }) => {
      const day = at(x, y)
      if (!free(day)) return false
      setHeld(true)
      setEye(day)
      /* At an end it moves that end. Anywhere else a new stay begins. */
      if (day === stay.from && nights) fixed.current = stay.to
      else if (day === stay.to && nights) fixed.current = stay.from
      else if (!nights && day !== stay.from) {
        fixed.current = stay.from
        put(stay.from, day)
      } else {
        fixed.current = day
        put(day, day)
      }
    },
    move: ({ x, y }) => put(fixed.current, at(x, y)),
    end: () => setHeld(false),
  })

  function turn(by: number) {
    const next = new Date(Date.UTC(year, mon - 1 + by, 1)).toISOString().slice(0, 7)
    setMonth(next)
    setEye(num(`${next}-01`))
  }
  const mark = React.useRef<number | null>(null)
  function key(event: React.KeyboardEvent) {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (by) {
      event.preventDefault()
      const next = eye + by
      setEye(next)
      if (iso(next).slice(0, 7) !== month) setMonth(iso(next).slice(0, 7))
      if (event.shiftKey) {
        mark.current ??= eye
        if (free(mark.current)) put(mark.current, next)
      }
      requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus())
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (!free(eye)) return
      if (mark.current !== null && mark.current !== eye) {
        put(mark.current, eye)
        mark.current = null
      } else {
        mark.current = eye
        put(eye, eye)
      }
    }
  }

  return (
    <section data-slot="date-ribbon" className={cn(panel, "w-full max-w-[340px] rounded-[28px] p-4", className)} {...props}>
      <div className="flex items-end justify-between px-1.5 pt-1">
        <p className="flex items-baseline gap-1.5">
          <span className="text-[40px] font-semibold tracking-[-0.05em]">
            <Roll live={held}>{String(nights)}</Roll>
          </span>
          <span className="text-ink-2">{words.nights(nights)}</span>
        </p>
        {total && (
          <p className="pb-1.5 text-[15px] font-medium">
            <Roll live={held}>{total(nights)}</Roll>
          </p>
        )}
      </div>
      <div className="mt-3 flex h-9 items-center justify-between ps-1.5">
        <span className="font-medium">
          <Swap id={month}>{say(first, { month: "long", year: "numeric" })}</Swap>
        </span>
        <span className="flex">
          <button type="button" aria-label={words.before} onClick={() => turn(-1)} className="flex size-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink focus-ring">
            <ChevronLeftIcon className="size-4" />
          </button>
          <button type="button" aria-label={words.after} onClick={() => turn(1)} className="flex size-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink focus-ring">
            <ChevronRightIcon className="size-4" />
          </button>
        </span>
      </div>
      <div aria-hidden className="mt-1 grid grid-cols-7 text-center text-[11px] text-ink-3">
        {Array.from({ length: 7 }, (_, n) => (
          <span key={n}>{say(start + n, { weekday: "narrow" })}</span>
        ))}
      </div>
      <div ref={box} className="mt-1">
        <div ref={grid} {...drag} onKeyDown={key} role="group" aria-label={words.calendar} className="relative touch-none select-none" style={{ height: weeks * ROW }}>
          {/* One piece of ribbon for each week. A piece grows out of the edge that it comes from. */}
          {Array.from({ length: weeks }, (_, w) => {
            const a = start + w * 7
            const from = Math.max(stay.from, a)
            const to = Math.min(stay.to, a + 6)
            const on = from <= to
            const open = stay.from < a
            const goes = stay.to > a + 6
            const l = on ? (from - a) * cell : stay.from >= a + 7 ? 7 * cell : 0
            const size = on ? (to - from + 1) * cell : 0
            return (
              <span
                key={w}
                aria-hidden
                className={cn("absolute overflow-hidden bg-brand transition-[left,width,opacity,border-radius] ease-spring motion-reduce:transition-none", held ? "duration-200" : "duration-[380ms]")}
                style={{ top: w * ROW + 2, height: ROW - 4, left: l, width: size, opacity: on ? 1 : 0, borderRadius: `${open ? 7 : 20}px ${goes ? 7 : 20}px ${goes ? 7 : 20}px ${open ? 7 : 20}px` }}
              />
            )
          })}
          <div className="relative grid grid-cols-7">
            {Array.from({ length: weeks * 7 }, (_, n) => {
              const day = start + n
              const inside = day >= first && day < first + count
              const on = day >= stay.from && day <= stay.to
              const end = day === stay.from || day === stay.to
              const ok = free(day)
              if (!inside) return <span key={day} style={{ height: ROW }} />
              return (
                <button
                  key={day}
                  type="button"
                  data-day={day}
                  tabIndex={day === eye ? 0 : -1}
                  aria-pressed={on}
                  aria-disabled={!ok || undefined}
                  aria-label={say(day, { weekday: "long", month: "long", day: "numeric" })}
                  className={cn("flex items-center justify-center text-[14px] tabular-nums outline-none", on ? "text-brand-ink" : ok ? "text-ink" : "text-ink-3/60 line-through", ok && "cursor-pointer")}
                  style={{ height: ROW }}
                >
                  <span className={cn("flex size-[34px] items-center justify-center rounded-full transition-[background-color,color,scale] duration-200 ease-spring [button:focus-visible>&]:shadow-[0_0_0_2px_var(--ink)]", end ? "bg-white font-semibold text-black" : !on && ok && "hover:bg-ink/8")}>{day - first + 1}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Said>{`${say(stay.from, { month: "long", day: "numeric" })} to ${say(stay.to, { month: "long", day: "numeric" })}, ${nights} ${words.nights(nights)}`}</Said>
    </section>
  )
}

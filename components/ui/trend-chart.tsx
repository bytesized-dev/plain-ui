"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Lines over time: a balance, a price, spending against a plan. Drawn from the
 * numbers you give it. The pointer, a finger or the arrow keys pick a point,
 * and onAtChange tells you which, so the big number above can follow.
 * It fills its box, so give it a height.
 */

type TrendLine = {
  name: string
  /** One for each label. Null where the line has not come yet, or has a gap. */
  values: (number | null)[]
  /** Any CSS colour. The accent when left out. */
  color?: string
  /** Fades to nothing under the line. */
  area?: boolean
  dashed?: boolean
  width?: number
}

type TrendChartProps = Omit<React.ComponentProps<"div">, "children"> & {
  lines: TrendLine[]
  /** What each point is called, such as its date. */
  labels: string[]
  /** How a value is written in the tooltip, on the axis and for a screen reader. */
  format?: (value: number) => string
  /** Names the chart for a screen reader. */
  label: string
  /** "smooth" bends without passing its points. "step" holds each value until the next. */
  curve?: "straight" | "smooth" | "step"
  /** The bottom and the top of the chart. Worked out from the values when left out. */
  min?: number
  max?: number
  /** How many level lines, with their values at the end. */
  guides?: number
  /** How many labels stand under the chart. */
  ticks?: number
  tooltip?: boolean
  /** The picked point, when your app keeps it. */
  at?: number | null
  onAtChange?: (at: number | null) => void
  /** Drawn over the plot, which is 0 to 100% wide and tall. */
  children?: React.ReactNode
}

type Point = [x: number, y: number]
const two = (n: number) => Math.round(n * 100) / 100

/** Bends through every point and never past one, so a balance is not drawn higher than it was. */
function smooth(points: Point[]) {
  const slope = points.map((p, n) => {
    const before = points[n - 1]
    const after = points[n + 1]
    if (!before || !after) return 0
    const one = (p[1] - before[1]) / (p[0] - before[0])
    const next = (after[1] - p[1]) / (after[0] - p[0])
    return one * next <= 0 ? 0 : (2 * one * next) / (one + next)
  })
  return points.slice(1).map((p, n) => {
    const from = points[n]
    const third = (p[0] - from[0]) / 3
    return `C${two(from[0] + third)} ${two(from[1] + third * slope[n])} ${two(p[0] - third)} ${two(p[1] - third * slope[n + 1])} ${two(p[0])} ${two(p[1])}`
  })
}

function draw(points: Point[], curve: TrendChartProps["curve"]) {
  if (!points.length) return ""
  const start = `M${two(points[0][0])} ${two(points[0][1])}`
  /* One point has no line yet, so it gets a dot from the round line cap. */
  if (points.length === 1) return `${start}h0.01`
  if (curve === "smooth") return start + smooth(points).join("")
  return start + points.slice(1).map((p) => (curve === "step" ? `H${two(p[0])}V${two(p[1])}` : `L${two(p[0])} ${two(p[1])}`)).join("")
}

/** The runs of a line between its gaps. */
function runs(values: (number | null)[]) {
  const found: { at: number; value: number }[][] = []
  values.forEach((value, at) => {
    if (value === null || !Number.isFinite(value)) return
    const last = found[found.length - 1]
    if (last && last[last.length - 1].at === at - 1) last.push({ at, value })
    else found.push([{ at, value }])
  })
  return found
}

function TrendChart({
  lines,
  labels,
  format = String,
  label,
  curve = "straight",
  min,
  max,
  guides = 0,
  ticks = 0,
  tooltip = true,
  at: asked,
  onAtChange,
  className,
  children,
  onPointerDown,
  onPointerMove,
  onPointerLeave,
  onKeyDown,
  onBlur,
  ...props
}: TrendChartProps) {
  const id = React.useId()
  const [own, setOwn] = React.useState<number | null>(null)
  const count = labels.length
  const last = count - 1
  const picked = asked === undefined ? own : asked
  const at = picked === null || picked > last ? null : picked

  const values = lines.flatMap((line) => line.values.filter((value): value is number => value !== null && Number.isFinite(value)))
  const low = min ?? (values.length ? Math.min(...values) : 0)
  const high = max ?? (values.length ? Math.max(...values) : 0)
  const x = (n: number) => (last > 0 ? n / last : 0.5)
  /* A flat line runs through the middle. */
  const y = (value: number) => (high > low ? 1 - (value - low) / (high - low) : 0.5)

  function pick(next: number | null) {
    if (next === at) return
    setOwn(next)
    onAtChange?.(next)
  }
  function point(event: React.PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect()
    if (count) pick(Math.max(0, Math.min(last, Math.round(((event.clientX - box.left) / box.width) * last))))
  }

  const said = (n: number) => [labels[n], ...lines.flatMap((line) => (line.values[n] == null ? [] : `${line.name} ${format(line.values[n])}`))].join(", ")

  if (!values.length)
    return (
      <div data-slot="trend-chart" className={cn("grid h-48 place-items-center text-[13px] text-ink-2", className)} {...props}>
        Nothing to draw yet
      </div>
    )

  return (
    <div data-slot="trend-chart" className={cn("flex h-48 w-full flex-col gap-2 text-[12px] text-ink-2", className)} {...props}>
      <div className="flex min-h-0 flex-1 gap-3">
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={at ?? last}
          aria-valuetext={said(at ?? last)}
          dir="ltr"
          className="relative isolate min-w-0 flex-1 touch-pan-y rounded-sm select-none focus-ring"
          onPointerDown={(event) => {
            onPointerDown?.(event)
            if (!event.defaultPrevented) point(event)
          }}
          onPointerMove={(event) => {
            onPointerMove?.(event)
            if (!event.defaultPrevented) point(event)
          }}
          onPointerLeave={(event) => {
            onPointerLeave?.(event)
            pick(null)
          }}
          onBlur={(event) => {
            onBlur?.(event)
            pick(null)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented) return
            const now = at ?? last
            const next = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, PageDown: now - 10, PageUp: now + 10, Home: 0, End: last }[event.key]
            if (event.key === "Escape" && at !== null) {
              event.stopPropagation()
              pick(null)
            }
            if (next === undefined) return
            event.preventDefault()
            pick(Math.max(0, Math.min(last, next)))
          }}
        >
          {Array.from({ length: guides }, (_, n) => (
            <span key={n} aria-hidden className="absolute inset-x-0 -z-1 h-px bg-line" style={{ top: `${guides > 1 ? (n / (guides - 1)) * 100 : 50}%` }} />
          ))}
          <svg
            key={`${count} ${labels[0]} ${labels[last]}`}
            viewBox="0 0 1000 200"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-0 size-full animate-in overflow-visible fade-in-0 duration-(--motion-slow)"
          >
            {lines.map((line, n) => {
              const color = line.color ?? "var(--brand)"
              return runs(line.values).map((run) => {
                const points = run.map((p): Point => [x(p.at) * 1000, y(p.value) * 200])
                const path = draw(points, curve)
                return (
                  <React.Fragment key={`${line.name} ${run[0].at}`}>
                    {line.area && run.length > 1 && (
                      <>
                        <defs>
                          <linearGradient id={`${id}-${n}`} x1="0" x2="0" y1="0" y2="200" gradientUnits="userSpaceOnUse">
                            <stop offset="0" stopColor={color} stopOpacity="0.22" />
                            <stop offset="1" stopColor={color} stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <path d={`${path}L${two(points[points.length - 1][0])} 200L${two(points[0][0])} 200Z`} fill={`url(#${id}-${n})`} />
                      </>
                    )}
                    <path
                      d={path}
                      fill="none"
                      stroke={color}
                      strokeWidth={run.length === 1 ? 6 : (line.width ?? 2)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={line.dashed ? "3 5" : undefined}
                      vectorEffect="non-scaling-stroke"
                    />
                  </React.Fragment>
                )
              })
            })}
          </svg>
          {children}
          {at !== null && (
            <div aria-hidden className="pointer-events-none absolute inset-y-0 z-1" style={{ left: `${x(at) * 100}%` }}>
              <span className="absolute inset-y-0 -ms-px w-px bg-ink-3/60" />
              {lines.map((line) =>
                line.values[at] == null ? null : (
                  <span
                    key={line.name}
                    className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-surface"
                    style={{ top: `${y(line.values[at]) * 100}%`, backgroundColor: line.color ?? "var(--brand)" }}
                  />
                )
              )}
              {tooltip && (
                <div className={cn("absolute top-0 grid w-max gap-1 rounded-lg border border-line bg-surface px-2.5 py-2 text-ink shadow-(--elev-pop)", x(at) > 0.5 ? "-translate-x-[calc(100%+10px)]" : "translate-x-2.5")}>
                  <span className="text-ink-2">{labels[at]}</span>
                  {lines.map((line) =>
                    line.values[at] == null ? null : (
                      <span key={line.name} className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ backgroundColor: line.color ?? "var(--brand)" }} />
                        {lines.length > 1 && <span className="text-ink-2">{line.name}</span>}
                        <span className="ms-auto ps-3 font-medium tabular-nums">{format(line.values[at])}</span>
                      </span>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        {guides > 1 && (
          <div aria-hidden className="relative tabular-nums">
            {/* Keeps the column as wide as its widest value. */}
            {Array.from({ length: guides }, (_, n) => format(high - ((high - low) * n) / (guides - 1))).map((text, n) => (
              <React.Fragment key={n}>
                <span className="invisible block h-0">{text}</span>
                <span className="absolute end-0 -translate-y-1/2" style={{ top: `${(n / (guides - 1)) * 100}%` }}>
                  {text}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
      {ticks > 0 && (
        <div aria-hidden dir="ltr" className="flex justify-between">
          {(count <= ticks ? labels : Array.from({ length: ticks }, (_, n) => labels[Math.round((n / Math.max(1, ticks - 1)) * last)])).map((text, n) => (
            <span key={n}>{text}</span>
          ))}
        </div>
      )}
    </div>
  )
}

export { TrendChart, type TrendChartProps, type TrendLine }

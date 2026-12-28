"use client"

import * as React from "react"

import { numbersOf, type FormNumbers } from "@/lib/form-answers"
import type { FormAnswer } from "@/lib/form-model"
import { TrendChart } from "@/components/ui/trend-chart"

const count = (n: number) => n.toLocaleString("en-US")
const part = (n: number) => `${Math.round(n * 100)}%`
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

function sayTime(seconds?: number) {
  if (seconds === undefined) return "None yet"
  if (seconds < 60) return `${Math.round(seconds)} s`
  const minutes = Math.floor(seconds / 60)
  return minutes < 60 ? `${minutes} min ${Math.round(seconds % 60)} s` : `${Math.round(minutes / 60)} h`
}

/** How the form does at a glance, and its finished answers day by day. */
function ParleyNumbers({ answers, views, days = 30 }: { answers: FormAnswer[]; /** How often the form was opened. Leave it out when the list is narrowed, because opens are only counted all together. */ views?: number; days?: number }) {
  const numbers = React.useMemo(() => numbersOf(answers, days), [answers, days])
  return <ParleyFigures numbers={{ ...numbers, views }} />
}

/** The same from numbers that a server worked out. */
function ParleyFigures({ numbers }: { numbers: FormNumbers }) {
  const { views, started, finished, seconds, days: trend } = numbers
  const days = trend.length
  const most = Math.max(...trend.map((one) => one.count))
  const tiles = [
    ...(views === undefined ? [] : [{ label: "Opened", value: count(views) }]),
    { label: "Started", value: count(started) },
    { label: "Finished", value: count(finished) },
    { label: "Of those who start, finish", value: started ? part(finished / started) : "None yet" },
    { label: "Time it usually takes", value: sayTime(seconds) },
  ]
  return (
    <section aria-label="Numbers" className="rounded-(--card-radius) border border-line bg-surface">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 p-4 sm:flex sm:flex-wrap sm:gap-x-10 sm:p-5">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex min-w-0 flex-col-reverse justify-end gap-1">
            <dt className="text-[13px] text-ink-2">{tile.label}</dt>
            <dd className="text-[24px] leading-tight font-medium tracking-[-0.02em]">{tile.value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line p-4 sm:p-5">
        <h3 className="mb-3 text-[13px] text-ink-2">Finished each day, last {days} days</h3>
        <TrendChart
          label={`Finished answers each day, last ${days} days`}
          lines={[{ name: "Finished", values: trend.map((one) => one.count), color: "var(--brand)", area: true }]}
          labels={trend.map((one) => day.format(new Date(one.date)))}
          format={count}
          min={0}
          max={Math.max(4, Math.ceil(most / 4) * 4)}
          guides={3}
          ticks={5}
          className="h-44"
        />
      </div>
    </section>
  )
}

export { ParleyFigures, ParleyNumbers, sayTime }

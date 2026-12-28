"use client"

import * as React from "react"

import { landingNumbers, type FormLandingDay } from "@/lib/form-landing"
import { ParleySegment } from "@/components/parley/ui/segment"
import { TrendChart } from "@/components/ui/trend-chart"

const count = (n: number) => n.toLocaleString("en-US")
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const share = (part: number, all: number) => (all ? `${Math.round((part / all) * 100)}%` : "None yet")
const SPANS = [{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }]

/** How a page does: who came, who answered, day by day, beside the days before and beside the bare link of the form. */
function ParleyLandingNumbers({ days, today, link }: { days: FormLandingDay[]; /** As yyyy-mm-dd. */ today: string; /** All visits and answers of the form, to hold the page against the rest of them. */ link?: { views: number; answers: number } }) {
  const [span, setSpan] = React.useState("30")
  const { days: shown, now, before } = landingNumbers(days, Number(span), today)
  const most = Math.max(4, Math.ceil(Math.max(...shown.map((one) => one.views)) / 4) * 4)
  const change = (a: number, b?: number) => (!b ? "" : a === b ? "Same as before" : `${Math.abs(Math.round(((a - b) / b) * 100))}% ${a > b ? "more" : "fewer"} than before`)
  const all = days.reduce((sum, one) => ({ views: sum.views + one.views, answers: sum.answers + one.answers }), { views: 0, answers: 0 })
  const rows = [
    { name: "This page", ...all },
    ...(link ? [{ name: "The form, from everywhere", views: link.views, answers: link.answers }] : []),
  ].map((one) => ({ ...one, part: one.views ? Math.min(1, one.answers / one.views) : 0 }))
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <section aria-label="Visits and answers" className="grid grid-cols-[minmax(0,1fr)] gap-5 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {([["Visits", count(now.views), change(now.views, before?.views)], ["Answers", count(now.answers), change(now.answers, before?.answers)], ["Of those who came, answered", share(now.answers, now.views), ""]] as const).map(([label, value, hint]) => (
              <div key={label} className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-[13px] text-ink-2">{label}</dt>
                <dd className="text-[24px] leading-tight font-medium tracking-[-0.02em] tabular-nums">{value}</dd>
                {hint && <dd className="text-[13px] text-ink-2">{hint}</dd>}
              </div>
            ))}
          </dl>
          <ParleySegment label="How far back" options={SPANS} value={span} onValueChange={setSpan} />
        </div>
        {all.views === 0 ? (
          <p className="py-10 text-center text-ink-2">Nobody came yet. Send out the link, and the visits show here.</p>
        ) : (
          <TrendChart
            label={`Visits and answers, last ${span} days`}
            lines={[{ name: "Visits", values: shown.map((one) => one.views), color: "var(--brand)", area: true }, { name: "Answers", values: shown.map((one) => one.answers), color: "var(--ink-2)" }]}
            labels={shown.map((one) => day.format(new Date(one.date)))}
            format={count}
            min={0}
            max={most}
            guides={3}
            ticks={span === "7" ? 7 : 5}
            className="h-52"
          />
        )}
      </section>
      {link && all.views > 0 && (
        <section aria-label="Does the page help" className="grid gap-3">
          <h2 className="text-[15px] font-semibold">Does the page help?</h2>
          <ul className="grid gap-4">
            {rows.map((one) => (
              <li key={one.name} className="grid gap-1.5">
                <span className="flex items-baseline justify-between gap-3">
                  <span>{one.name}</span>
                  <span className="text-ink-2 tabular-nums">{share(one.answers, one.views)} of {count(one.views)}</span>
                </span>
                <span aria-hidden className="h-2 overflow-hidden rounded-full bg-fill"><span style={{ width: `${one.part * 100}%` }} className="block h-full rounded-full bg-brand forced-colors:bg-[CanvasText]" /></span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-ink-2">How many of those who came sent the form. The second line counts every visit to the form, also from this page.</p>
        </section>
      )}
    </div>
  )
}

export { ParleyLandingNumbers }

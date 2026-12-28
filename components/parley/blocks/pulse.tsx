"use client"

import { sayChange, type FormPulse } from "@/lib/form-home"
import { TrendingDownIcon } from "@/components/icons/trending-down"
import { TrendingUpIcon } from "@/components/icons/trending-up"
import { TrendChart } from "@/components/ui/trend-chart"

const count = (n: number) => n.toLocaleString("en-US")
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

/** How all forms did in the last days, against the days before. */
function ParleyPulse({ pulse }: { pulse: FormPulse }) {
  const { now, before, days } = pulse
  const share = (part: FormPulse["now"]) => (part.started ? Math.min(100, Math.round((part.finished / part.started) * 100)) : 0)
  const most = Math.max(...days.map((one) => one.count))
  const tiles = [
    { label: "Finished answers", value: count(now.finished), change: sayChange(now.finished, before.finished), up: now.finished - before.finished },
    { label: "Started", value: count(now.started), change: sayChange(now.started, before.started), up: now.started - before.started },
    { label: "Finish rate", value: now.started ? `${share(now)}%` : "None yet", change: before.started ? `${share(before)}% before` : "None before", up: before.started ? share(now) - share(before) : 0 },
  ]
  return (
    <section aria-label="How it went" className="rounded-(--card-radius) border border-line bg-surface">
      <dl className="grid gap-5 p-4 sm:grid-cols-3 sm:p-5">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-[13px] text-ink-2">{tile.label}</dt>
            <dd className="text-[28px] leading-tight font-medium tracking-[-0.02em] tabular-nums">{tile.value}</dd>
            <dd className="flex items-center gap-1.5 text-[13px] text-ink-2 [&_svg]:size-3.5">
              {tile.up > 0 ? <TrendingUpIcon aria-hidden className="text-ok-ink" /> : tile.up < 0 ? <TrendingDownIcon aria-hidden /> : null}
              {tile.change}
            </dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line p-4 sm:p-5">
        <TrendChart
          label={`Finished answers each day, last ${days.length} days`}
          lines={[{ name: "Finished", values: days.map((one) => one.count), color: "var(--brand)", area: true }]}
          labels={days.map((one) => day.format(new Date(one.date)))}
          format={count}
          min={0}
          max={Math.max(4, Math.ceil(most / 4) * 4)}
          guides={3}
          ticks={days.length > 7 ? 5 : 7}
          className="h-44"
        />
      </div>
    </section>
  )
}

export { ParleyPulse }

"use client"

import { followLink } from "@/lib/block-utils"
import { forecast, limitState, type FormUsage } from "@/lib/form-team"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyMeter } from "@/components/parley/ui/meter"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { TrendChart } from "@/components/ui/trend-chart"

const count = (n: number) => n.toLocaleString("en-US")
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const long = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" })

/** The month so far: how much of the plan is used, how it will end, and which forms use it. */
function ParleyUsageReport({ usage, used, limit, planName, forms, plansHref, onNavigate }: { usage: FormUsage; used: number; limit: number; planName: string; /** The name and the page of a form that is still there. */ forms: { id: string; name: string; href: string }[]; plansHref: string; onNavigate?: (href: string) => void }) {
  const [year, month] = usage.startsOver.split("-").map(Number)
  /* The day before the first of the next month. */
  const inMonth = new Date(Date.UTC(year, month - 1, 0)).getUTCDate()
  const end = forecast(usage.days, inMonth)
  const state = limitState(used, limit)
  const starts = long.format(new Date(usage.startsOver))
  const highest = Math.max(4, ...usage.days.map((one) => one.count))
  /* The total so far, so the line can be held against the limit. */
  const sums = usage.days.map((_, n) => usage.days.slice(0, n + 1).reduce((sum, one) => sum + one.count, 0))
  const most = Math.max(1, ...usage.forms.map((one) => one.count))
  const go = <ParleyButton asChild size="sm"><a href={plansHref} onClick={(event) => followLink(event, plansHref, onNavigate)}>See bigger plans</a></ParleyButton>
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      {state === "over" ? (
        <ParleyNotice tone="danger" title="You reached the limit of this month" action={go}>
          Your forms stay open. {usage.held > 0 ? `${count(usage.held)} new ${usage.held === 1 ? "answer waits" : "answers wait"} for you` : "New answers wait for you"} until {starts}, or show right away on a bigger plan.
        </ParleyNotice>
      ) : end !== undefined && end > limit ? (
        <ParleyNotice tone="warn" title="It will not last the month" action={go}>If it goes on like this, you get about {count(end)} answers, and {planName} has room for {count(limit)}.</ParleyNotice>
      ) : null}
      <section aria-label="This month" className="grid gap-5 rounded-(--card-radius) border border-line p-5">
        <dl className="grid gap-4 sm:grid-cols-3">
          {[["Answers this month", count(used)], [`Room on ${planName}`, count(limit)], ["By the end of the month", end === undefined ? "Too early to say" : `About ${count(end)}`]].map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <dt className="text-[13px] text-ink-2">{label}</dt>
              <dd className="text-[22px] leading-tight font-medium tracking-[-0.02em] tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <ParleyMeter label="Used" unit="answers" used={used} limit={limit} />
        <TrendChart
          label="Answers this month, added up day by day"
          lines={[{ name: "In all", values: sums, color: "var(--brand)", area: true }]}
          labels={usage.days.map((one) => day.format(new Date(one.date)))}
          format={count}
          min={0}
          max={Math.max(highest, Math.ceil((sums.at(-1) ?? 0) / 4) * 4)}
          guides={3}
          ticks={Math.min(5, usage.days.length)}
          className="h-40"
        />
        <p className="text-[13px] text-ink-2">It starts over on {starts}. An answer counts once it is finished, and spam never counts.</p>
      </section>
      <section aria-label="By form" className="grid gap-3">
        <h2 className="text-[15px] font-semibold">By form</h2>
        {usage.forms.length === 0 && <p className="text-ink-2">No answers yet this month.</p>}
        <ul className="grid gap-4">
          {usage.forms.map((one) => {
            const form = forms.find((all) => all.id === one.id)
            return (
              <li key={one.id} className="grid gap-1.5">
                <span className="flex items-baseline justify-between gap-3">
                  {form ? <a href={form.href} onClick={(event) => followLink(event, form.href, onNavigate)} className="min-w-0 truncate rounded-[4px] hover:underline focus-ring">{form.name}</a> : <span className="text-ink-2">A form you can’t open</span>}
                  <span className="shrink-0 text-ink-2 tabular-nums">{count(one.count)}</span>
                </span>
                <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-fill"><span style={{ width: `${(one.count / most) * 100}%` }} className="block h-full rounded-full bg-brand" /></span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export { ParleyUsageReport }

"use client"

import * as React from "react"

import { overTime, trendable, type FormStep } from "@/lib/form-answers"
import { nameIn, type FormAnswer, type FormContent } from "@/lib/form-model"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { TrendChart } from "@/components/ui/trend-chart"

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })
const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" })
const STEPS = { week: 9, month: 6 }

/** How the answer to one question changes, week by week or month by month. Each choice has a small chart of its own. */
function ParleyOverTime({ content, answers }: { content: FormContent; answers: FormAnswer[] }) {
  const questions = React.useMemo(() => trendable(content), [content])
  /* A rating says the most over time, so it comes first. */
  const [picked, setPicked] = React.useState("")
  const [step, setStep] = React.useState<FormStep>("week")
  const question = questions.find((one) => one.id === picked) ?? questions.find((one) => one.kind === "rating" || one.kind === "scale") ?? questions[0]
  const trend = React.useMemo(() => question && overTime(question, answers, step, STEPS[step]), [question, answers, step])
  if (!question || !trend) return <ParleyEmpty title="Nothing to follow yet">Ask a question with choices, a rating or a number.</ParleyEmpty>
  const labels = trend.from.map((date) => (step === "week" ? `Week of ${day.format(date)}` : month.format(date)))
  const say = (value: number) => (trend.unit === "share" ? `${Math.round(value * 100)}%` : (Math.round(value * 10) / 10).toLocaleString("en-US"))
  const one = trend.lines.length === 1
  return (
    <section aria-label="Over time" className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-[420px]">
          <ParleySelect show label="Question" value={question.id} onValueChange={setPicked} options={questions.map((one) => ({ value: one.id, label: nameIn(one.title, content) || "A question with no words" }))} />
        </div>
        <ParleySegment label="Step" value={step} onValueChange={setStep} options={[{ value: "week", label: "By week" }, { value: "month", label: "By month" }]} />
      </div>
      <ul className={one ? "grid" : "grid gap-4 sm:grid-cols-2"}>
        {trend.lines.map((line) => {
          const known = line.values.filter((value) => value !== null)
          const change = known.length > 1 ? known.at(-1)! - known[0] : 0
          const most = trend.unit === "share" ? 1 : question.kind === "number" ? undefined : question.max
          return (
            <li key={line.id} className="grid min-w-0 content-start gap-3 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <h3 className="min-w-0 leading-snug font-medium wrap-anywhere">{one ? nameIn(question.title, content) : line.label}</h3>
                <p className="text-end leading-tight">
                  <span className="block text-[20px] font-medium tabular-nums">{known.length ? say(known.at(-1)!) : "None"}</span>
                  <span className="text-[13px] whitespace-nowrap text-ink-2">{!known.length ? "no answers" : Math.abs(change) < (trend.unit === "share" ? 0.005 : 0.05) ? "as it was" : `${change > 0 ? "up from" : "down from"} ${say(known[0])}`}</span>
                </p>
              </div>
              {known.length > 0 && <TrendChart label={`${line.label}, by ${step}`} lines={[{ name: line.label, values: line.values, color: "var(--brand)", area: true }]} labels={labels} format={say} min={Math.min(0, ...known)} max={most ?? Math.max(0, ...known)} guides={one ? 4 : 2} ticks={one ? 4 : 2} className={one ? "h-60" : "h-32"} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export { ParleyOverTime }

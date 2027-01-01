"use client"

import * as React from "react"

import { reportOf, type FormTopic } from "@/lib/form-answers"
import { summarize } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { sampleTopics } from "@/components/parley/app/sample-topics"
import { ParleyDropOff } from "@/components/parley/blocks/drop-off"
import { ParleyReport } from "@/components/parley/blocks/report"
import { voice } from "@/components/parley/site/parts"
import { answersTo, contentOf, formOf, studio } from "@/components/parley/site/sample"
import { ParleyButton } from "@/components/parley/ui/button"

/* Everyone who answered as one column for each number of stars. Yours falls on top of its column. */
function Landed({ stars }: { stars?: number }) {
  const all = React.useMemo(() => answersTo("workshop"), [])
  const question = contentOf("workshop").questions.find((one) => one.id === "stars")!
  const before = React.useMemo(() => summarize(question, all), [all, question])
  const now = stars ? (before.average! * before.answered + stars) / (before.answered + 1) : before.average!
  const counts = [1, 2, 3, 4, 5].map((n) => all.filter((one) => one.values.stars === n).length)
  return (
    <div className="flex flex-col-reverse gap-10">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
        <p className={cn(voice, "text-[clamp(88px,9vw,144px)] leading-[0.8] tracking-[-0.06em] tabular-nums")}>{now.toFixed(2)}</p>
        <p role="status" className="max-w-[30ch] flex-1 basis-60 text-[17px] leading-relaxed text-ink-2">{stars ? `Yours is in. It was ${before.average!.toFixed(2)} before, from ${before.answered} people.` : `The average of ${before.answered} people who came to a made-up studio. Yours would change it.`}</p>
      </div>
      <ol className="grid min-h-64 grid-cols-5 items-end gap-3 md:gap-5">
        {counts.map((count, at) => {
          const mine = stars === at + 1
          return (
            <li key={at} aria-label={`${at + 1} ${at ? "stars" : "star"}: ${count + (mine ? 1 : 0)} people${mine ? ", and one is you" : ""}`} className="grid justify-items-center gap-3">
              {/* One square for each person. */}
              <span aria-hidden className="flex w-full flex-wrap-reverse content-start gap-[3px]">
                {Array.from({ length: count }, (_, n) => <span key={n} className="h-3.5 w-[calc((100%-12px)/5)] rounded-[3px] bg-[color-mix(in_srgb,var(--brand)_38%,var(--page))]" />)}
                {mine && <span key={`you-${stars}`} className="h-3.5 w-[calc((100%-12px)/5)] rounded-[3px] bg-ink animate-in duration-700 ease-plain slide-in-from-top-32 motion-reduce:animate-none" />}
              </span>
              <span aria-hidden className={cn("text-[16px] tabular-nums", mine ? "font-semibold" : "text-ink-2")}>{mine ? "You" : at + 1}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const MOODS: Record<FormTopic["mood"], string> = { good: "Happy", mixed: "Mixed", bad: "Unhappy" }
function Topics() {
  const answers = React.useMemo(() => answersTo("workshop"), [])
  const topics = React.useMemo(() => sampleTopics(answers, "more"), [answers])
  const said = (topic: FormTopic) => [...new Set(answers.filter((one) => topic.ids.includes(one.id)).map((one) => String(one.values.more)))]
  const [open, setOpen] = React.useState<string>()
  return (
    <ul className="grid grid-cols-1 items-start gap-x-12 gap-y-14 sm:grid-cols-2">
      {topics.map((topic, at) => {
        /* Someone can write about two things. What the topic before this one starts with comes last here. */
        const before = at ? said(topics[at - 1])[0] : ""
        const texts = said(topic).sort((a, b) => Number(a === before) - Number(b === before))
        const all = open === topic.id
        return (
          <li key={topic.id}>
            <h3 className="text-[clamp(24px,2.4vw,34px)] leading-tight font-medium tracking-[-0.02em]">{topic.name}</h3>
            <p className="mt-1.5 text-[16px] text-ink-2">{topic.ids.length} people, {MOODS[topic.mood].toLowerCase()}</p>
            <ul className="mt-4 grid gap-2.5 text-[19px] leading-snug">{(all ? texts : texts.slice(0, 1)).map((text) => <li key={text}>&ldquo;{text}&rdquo;</li>)}</ul>
            {texts.length > 1 && <ParleyButton kind="outline" size="sm" aria-expanded={all} aria-label={`${all ? "Less" : "More"} about ${topic.name}`} className="mt-4" onClick={() => setOpen(all ? undefined : topic.id)}>{all ? "Less" : "What else they said"}</ParleyButton>}
          </li>
        )
      })}
    </ul>
  )
}

function Left() {
  const answers = studio().answers.filter((one) => one.formId === "workshop" && !one.spam)
  return <ParleyDropOff content={contentOf("workshop")} answers={answers} />
}

/* Someone who stopped halfway counts as started, and their stars wait until they are done. */
function Report() {
  const report = React.useMemo(() => {
    const all = studio().answers.filter((one) => one.formId === "workshop")
    const sums = (from: typeof all) => reportOf(contentOf("workshop"), from, { ...formOf("workshop").report!, texts: false })
    return { ...sums(all), results: sums(all.filter((one) => one.finishedAt)).results.slice(0, 2) }
  }, [])
  return <ParleyReport report={report} by="Fernhill Studio" heading="h2" />
}

export { Landed, Left, Report, Topics }

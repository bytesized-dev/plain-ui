"use client"

import * as React from "react"

import { reportOf } from "@/lib/form-answers"
import { summarize, type FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { sampleTopics } from "@/components/parley/app/sample-topics"
import { ParleyDropOff } from "@/components/parley/blocks/drop-off"
import { ParleyReport } from "@/components/parley/blocks/report"
import { ParleyTopics } from "@/components/parley/blocks/topics"
import { room, SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle, voice } from "@/components/parley/site/parts"
import { answersTo, contentOf, formOf, studio } from "@/components/parley/site/sample"
import { useVisit } from "@/components/parley/site/visit"

const STARS: FormQuestion = { id: "stars", kind: "rating", title: "", max: 5 }
const starsIn = (said?: string) => Number(said?.[0]) || undefined

function ParleySiteAnswers() {
  const [visit, say] = useVisit()
  const stars = starsIn(visit.answers)
  return (
    <>
      <SiteAsk page="answers" text="You were not there, we know. Say something anyway, and see where it lands." question={STARS} value={stars} onValueChange={(value) => say("answers", value ? `${value} ${value === 1 ? "star" : "stars"}` : "")} />
      <SiteNear soon className={cn(room, "mt-12 min-h-[474px] md:mt-16 lg:min-h-[271px]")}><Landed stars={stars} /></SiteNear>

      <SiteSection className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-36">
          <SiteTitle>It reads every one for you.</SiteTitle>
          <SiteText className="mt-5">What people wrote, sorted by what it is about. Press one and read it in their own words.</SiteText>
        </div>
        <SiteNear className="min-h-[301px]"><Topics /></SiteNear>
      </SiteSection>

      <section className="mt-28 bg-fill md:mt-44">
        <div className={cn(room, "grid items-center gap-x-16 gap-y-12 py-16 md:py-24 lg:grid-cols-2")}>
          <div>
            <SiteTitle>And it knows where they gave up.</SiteTitle>
            <SiteText className="mt-5">See the question people left at. Make it shorter, or let them skip it.</SiteText>
          </div>
          <SiteNear className="min-h-[434px] md:min-h-[338px]"><Left /></SiteNear>
        </div>
      </section>

      <SiteSection>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2">
          <SiteTitle>Show it to the others.</SiteTitle>
          <SiteText className="self-end">A report has a link of its own. It shows the sums, and never who said what.</SiteText>
        </div>
        <SiteNear className="mt-12 min-h-[820px]"><Report /></SiteNear>
      </SiteSection>
      <SiteNext page="answers" />
    </>
  )
}

/* Everyone who answered as one column for each number of stars. Yours falls on top of its column. */
function Landed({ stars }: { stars?: number }) {
  const all = React.useMemo(() => answersTo("workshop"), [])
  const question = contentOf("workshop").questions.find((one) => one.id === "stars")!
  const before = React.useMemo(() => summarize(question, all), [all, question])
  const now = stars ? (before.average! * before.answered + stars) / (before.answered + 1) : before.average!
  const counts = [1, 2, 3, 4, 5].map((n) => all.filter((one) => one.values.stars === n).length)
  return (
    <div className="grid items-end gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <p className={cn(voice, "text-[clamp(96px,14vw,216px)] leading-[0.8] tracking-[-0.06em] tabular-nums")}>{now.toFixed(2)}</p>
        <p role="status" className="mt-7 max-w-[34ch] text-[18px] leading-relaxed text-ink-2">{stars ? `Yours is in. It was ${before.average!.toFixed(2)} before, from ${before.answered} people.` : `The average of ${before.answered} people who came to a made-up studio. Yours would change it.`}</p>
      </div>
      <ol className="grid grid-cols-5 items-end gap-3 md:gap-5">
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

function Topics() {
  const content = React.useMemo(() => contentOf("workshop"), [])
  const answers = React.useMemo(() => answersTo("workshop"), [])
  const [open, setOpen] = React.useState<string>()
  const said = answers.find((one) => one.id === open)
  return (
    <div className="grid grid-cols-1 gap-4">
      <ParleyTopics content={content} answers={answers} onFind={async (id) => sampleTopics(answers, id)} onPick={(topic) => setOpen(topic.ids[0])} onOpen={setOpen} />
      <p role="status" className="text-[18px] leading-relaxed empty:hidden">{said && `"${said.values.more ?? said.values.home}"`}</p>
    </div>
  )
}

function Left() {
  const answers = studio().answers.filter((one) => one.formId === "workshop" && !one.spam)
  return <ParleyDropOff content={contentOf("workshop")} answers={answers} />
}

function Report() {
  const report = React.useMemo(() => reportOf(contentOf("workshop"), studio().answers.filter((one) => one.formId === "workshop"), { ...formOf("workshop").report!, texts: false }), [])
  return (
    <div tabIndex={0} role="region" aria-label="A report" className="h-[820px] overflow-y-auto rounded-[28px] border border-line bg-page px-5 py-10 focus-ring-inset md:px-12 md:py-16">
      <ParleyReport report={report} by="Fernhill Studio" heading="h2" />
    </div>
  )
}

export { ParleySiteAnswers }

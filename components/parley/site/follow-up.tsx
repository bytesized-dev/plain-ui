"use client"

import * as React from "react"

import { later } from "@/lib/later"
import { type FormAutomation, type FormAutomationStep } from "@/lib/form-automation"
import type { FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { room, SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"

/* What is heavy comes in a file of its own, after the page. */
const Mail = later(() => import("@/components/parley/site/follow-up-parts").then((file) => file.Mail))
const Steps = later(() => import("@/components/parley/site/follow-up-parts").then((file) => file.Steps))
const Person = later(() => import("@/components/parley/site/follow-up-parts").then((file) => file.Person))

const DAYS = 10
/* Where it stands until someone moves it. */
const START = 3
const WAIT: FormQuestion = { id: "wait", kind: "slider", title: "", min: 0, max: DAYS, step: 1, unit: "days" }
const sayDays = (days: number) => (days === 0 ? "Right away" : days === 1 ? "1 day" : `${days} days`)
const MAILS = [
  [0, "You have a place, {first name}", "Your place at the wheel is booked. Two minutes now save you ten in class: find out which clay suits you."],
  [3, "Which clay is yours, {first name}?", "Your class is coming up. Find out which clay suits your hands, and we put it on your table."],
  [7, "Almost time for your class", "Bring an apron and short nails. And find out which clay suits you, so it is on your table when you come."],
] as const

const mailAfter = (days: number): Extract<FormAutomationStep, { kind: "mail" }> => {
  const [, subject, text] = MAILS.findLast(([from]) => days >= from)!
  return { id: "m1", kind: "mail", subject, text: `Hi {first name},\n\n${text}`, formId: "clay", button: "Find my clay" }
}

function ParleySiteFollowUp() {
  const [visit, say] = useVisit()
  const said = visit["follow-up"]
  const days = said === undefined ? undefined : said === "Right away" ? 0 : parseInt(said)
  const wait = days ?? START
  /* What someone changed in the steps, for as long as the days stay the same. */
  const [changed, setChanged] = React.useState<{ wait: number; plan: Plan }>()
  const plan = React.useMemo(() => (changed?.wait === wait ? changed.plan : planFor(wait)), [changed, wait])
  const sends = plan.steps.findIndex((one) => one.kind === "mail")
  const hours = plan.steps.slice(0, Math.max(sends, 0)).reduce((sum, one) => sum + (one.kind === "wait" ? one.amount * (one.unit === "days" ? 24 : 1) : 0), 0)
  const first = plan.steps.find((one) => one.kind === "mail") ?? mailAfter(wait)
  return (
    <>
      <SiteAsk
        page="follow-up"
        text="Ada signs up for a class today. When should the studio write?"
        question={WAIT}
        value={days ?? START}
        onValueChange={(value) => say("follow-up", sayDays(Number(value)))}
        beside={<SiteNear soon className="min-h-[396px]"><Mail mail={first} /></SiteNear>}
      />
      <section className="mt-16 bg-fill md:mt-24">
        <div className={cn(room, "grid items-start gap-x-16 gap-y-12 py-14 md:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]")}>
          <SiteNear soon className="min-h-[330px] lg:sticky lg:top-36"><Days hours={hours} sends={sends >= 0} /></SiteNear>
          <SiteNear soon className="min-h-[640px]"><Steps key={wait} plan={plan} onChange={(change) => setChanged({ wait, plan: { ...plan, ...change } })} /></SiteNear>
        </div>
      </section>

      <SiteSection className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <SiteNear className="min-h-[480px] max-lg:order-2"><Person subject={first.subject} days={Math.round(hours / 24)} /></SiteNear>
        <div>
          <SiteTitle>You remember everyone.</SiteTitle>
          <SiteText className="mt-5">Each answer finds its person. When Ada comes back, you know what brought them here the first time.</SiteText>
        </div>
      </SiteSection>
      <SiteNext page="follow-up" />
    </>
  )
}

const dayName = new Intl.DateTimeFormat("en-US", { weekday: "short" })
const wholeDay = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" })
const dayIn = (days: number) => {
  const day = new Date()
  day.setDate(day.getDate() + days)
  return day
}

/* The days from now on, and the one it goes out. */
function Days({ hours, sends }: { hours: number; /** Every email can be taken out. */ sends: boolean }) {
  const days = Math.round(hours / 24)
  return (
    <div>
      <SiteTitle className="max-w-[16ch]">Write it once. It goes on by itself.</SiteTitle>
      <p role="status" className="mt-5 max-w-[44ch] text-[18px] leading-relaxed text-ink-2">{!sends ? "No email goes out now." : days ? `Ada hears from you on ${wholeDay.format(dayIn(days))}.` : hours ? "Ada hears from you today." : "Ada hears from you before the tab is closed."} Open a step and change it, also the words of the email.</p>
      <ol aria-hidden className="mt-10 flex gap-1.5">
        {Array.from({ length: DAYS + 1 }, (_, n) => (
          <li key={n} className={cn("min-w-0 flex-1 rounded-[10px] border border-line pt-2 pb-8 text-center transition-colors duration-300 md:pt-3 md:pb-14", sends && n <= days && "bg-(--tint)", sends && n === days && "border-brand bg-brand text-brand-ink")}>
            <span className="block text-[13px]">{dayName.format(dayIn(n))[0]}</span>
            <span className="block text-[17px] font-medium tabular-nums md:text-[20px]">{dayIn(n).getDate()}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

type Plan = Pick<FormAutomation, "start" | "steps">
const planFor = (days: number): Plan => ({
  start: { kind: "answer", formId: "spring" },
  steps: [
    ...(days ? [{ id: "w1", kind: "wait" as const, amount: days, unit: "days" as const }] : []),
    mailAfter(days),
    { id: "w2", kind: "wait", amount: 4, unit: "days" },
    { id: "o1", kind: "only", is: "silent", ref: "clay" },
    { id: "m2", kind: "mail", subject: "Two minutes, {first name}?", text: "Hi {first name},\n\nWe would still like to put the right clay on your table.", formId: "clay", button: "Find my clay" },
  ],
})
export { ParleySiteFollowUp }

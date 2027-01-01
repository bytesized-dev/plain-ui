"use client"

import * as React from "react"

import { automationMail, type FormAutomation, type FormAutomationStep } from "@/lib/form-automation"
import type { FormContactEvent } from "@/lib/form-contacts"
import type { FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { THEMES } from "@/components/parley/app/themes"
import { ParleyAutomationSteps } from "@/components/parley/blocks/automation-steps"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { ParleyPersonTimeline } from "@/components/parley/blocks/person-timeline"
import { room, SiteApp, SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { studio } from "@/components/parley/site/sample"
import { useVisit } from "@/components/parley/site/visit"
import { themeStyle } from "@/components/parley/ui/theme"

const DAYS = 10
const WAIT: FormQuestion = { id: "wait", kind: "slider", title: "", min: 0, max: DAYS, step: 1, unit: "days" }
const ADA = { name: "Ada Costa", email: "ada.costa@example.com", company: "" }
const night = THEMES.find((one) => one.id === "night")!
const kiln = THEMES.find((one) => one.id === "kiln")!
const mailLook = { by: "Fernhill Studio", theme: { ...kiln, picture: undefined }, linkOf: () => "https://forms.fernhill.example/after-the-workshop" }
const sayDays = (days: number) => (days === 0 ? "Right away" : days === 1 ? "1 day" : `${days} days`)
const SUBJECTS = [[0, "How was it, {first name}?", "Your hands are still dusty, so this is a good moment.\n\nHow was the class? It takes a minute."], [3, "How was your class, {first name}?", "Your bowl is in the kiln. While it gets hot, will you tell us how the class was? It takes a minute."], [7, "Your bowl is ready", "Your bowl came out well. Pick it up any day after ten, and tell us then how you liked the class."]] as const

const mailAfter = (days: number): Extract<FormAutomationStep, { kind: "mail" }> => {
  const [, subject, text] = SUBJECTS.findLast(([from]) => days >= from)!
  return { id: "m1", kind: "mail", subject, text: `Hi {first name},\n\n${text}`, formId: "workshop", button: "Tell us" }
}

function ParleySiteFollowUp() {
  const [visit, say] = useVisit()
  const said = visit["follow-up"]
  const days = said === undefined ? undefined : said === "Right away" ? 0 : parseInt(said)
  return (
    <>
      <SiteAsk
        page="follow-up"
        text="Ada signs up for a class today. When should the studio write back?"
        question={WAIT}
        value={days}
        onValueChange={(value) => say("follow-up", sayDays(Number(value)))}
      />
      <section style={themeStyle(night)} className="mt-14 md:mt-20">
        <SiteNear soon className="min-h-[761px] md:min-h-[812px]"><Sent days={days ?? 3} /></SiteNear>
      </section>

      <SiteSection className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <SiteNear className="min-h-[801px] md:min-h-[762px] max-lg:order-2"><Steps key={days} days={days ?? 3} /></SiteNear>
        <div className="lg:sticky lg:top-36">
          <SiteTitle>Write it once. It goes on by itself.</SiteTitle>
          <SiteText className="mt-5">Wait, write, look if they answered, write again. Open a step and change it. Nobody gets a second email once they have answered.</SiteText>
        </div>
      </SiteSection>

      <SiteSection>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
          <div>
            <SiteTitle>You remember everyone.</SiteTitle>
            <SiteText className="mt-5">Each answer finds its person. When Ada comes back, you know what brought them here the first time.</SiteText>
          </div>
          <SiteNear className="min-h-[480px]"><Person days={days ?? 3} /></SiteNear>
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

/* The days from now on, and the email on the one it goes out. */
function Sent({ days }: { days: number }) {
  const mail = React.useMemo(() => automationMail(mailAfter(days), ADA, mailLook), [days])
  return (
    <div className={cn(room, "py-14 md:py-20")}>
      <p role="status" className="text-[clamp(28px,3.6vw,52px)] leading-[1.08] font-medium tracking-[-0.025em] text-balance">{days ? `Ada hears from you on ${wholeDay.format(dayIn(days))}.` : "Ada hears from you with clay still on both hands."}</p>
      <ol aria-hidden className="mt-12 flex gap-1.5 md:gap-2.5">
        {Array.from({ length: DAYS + 1 }, (_, n) => (
          <li key={n} className={cn("min-w-0 flex-1 rounded-[10px] border border-line pt-2 pb-8 text-center transition-colors duration-300 md:rounded-[14px] md:pt-3 md:pb-14", n <= days && "bg-(--tint)", n === days && "border-brand bg-brand text-brand-ink")}>
            <span className="block text-[13px] md:hidden">{dayName.format(dayIn(n))[0]}</span>
            <span className="hidden text-[14px] md:block">{n ? dayName.format(dayIn(n)) : "Now"}</span>
            <span className="block text-[17px] font-medium tabular-nums md:text-[26px]">{dayIn(n).getDate()}</span>
          </li>
        ))}
      </ol>
      <div style={{ "--at": days / DAYS } as React.CSSProperties} className="mt-6 transition-[padding] duration-500 ease-plain motion-reduce:transition-none lg:ps-[calc((100%-560px)*var(--at))]">
        <SiteApp className="w-[560px] max-w-full"><ParleyMailPreview mail={mail} /></SiteApp>
      </div>
    </div>
  )
}

function Steps({ days }: { days: number }) {
  const [automation, setAutomation] = React.useState<Pick<FormAutomation, "start" | "steps">>(() => ({
    start: { kind: "answer", formId: "spring" },
    steps: [
      ...(days ? [{ id: "w1", kind: "wait" as const, amount: days, unit: "days" as const }] : []),
      mailAfter(days),
      { id: "w2", kind: "wait", amount: 4, unit: "days" },
      { id: "o1", kind: "only", is: "silent", ref: "workshop" },
      { id: "m2", kind: "mail", subject: "One minute, {first name}?", text: "Hi {first name},\n\nWe would still love to hear how your class was.", formId: "workshop", button: "Tell us" },
    ],
  }))
  return <ParleyAutomationSteps automation={automation} forms={studio().forms} groups={[{ id: "regulars", name: "Regulars" }, { id: "shops", name: "Shops" }]} mail={mailLook} person={ADA} owner="jo@example.com" onChange={(change) => setAutomation((now) => ({ ...now, ...change }))} />
}

function Person({ days }: { days: number }) {
  const ago = (many: number) => dayIn(-many).toISOString()
  const events: FormContactEvent[] = [
    { id: "e3", at: ago(2), kind: "answer", formId: "workshop", answerId: "a3" },
    { id: "e2", at: ago(4), kind: "mail", formId: "workshop", automationId: "after-class", subject: automationMail(mailAfter(days), ADA, mailLook).subject },
    { id: "e1", at: ago(4 + days), kind: "answer", formId: "spring", answerId: "a1" },
    { id: "e0", at: ago(96), kind: "answer", formId: "clay", answerId: "a0" },
  ]
  return (
    <div className="rounded-[24px] border border-line bg-page p-6 md:p-9">
      <h3 className="text-[24px] font-medium tracking-[-0.015em]">{ADA.name}</h3>
      <p className="mt-1 mb-7 text-[16px] text-ink-2">{ADA.email}</p>
      <ParleyPersonTimeline events={events} addedAt={ago(96)} from="form" nameOf={(event) => (event.automationId ? "Ask how the class was" : studio().forms.find((one) => one.id === event.formId)!.name)} hrefOf={() => "#page"} onNavigate={() => {}} />
    </div>
  )
}

export { ParleySiteFollowUp }

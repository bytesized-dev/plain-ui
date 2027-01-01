"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import type { FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { PLANS, PLAN_LIMITS, PLAN_QUESTIONS } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { monthlyPrice, ParleyPlans, price, type ParleyCycle, type ParleyPlan } from "@/components/parley/blocks/plans"
import { signUp } from "@/components/parley/site/frame"
import { SITE_PAGES, sitePath } from "@/components/parley/site/pages"
import { bigButton, room, SiteAsk, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { keepPlan, useVisit } from "@/components/parley/site/visit"
import { ParleyButton } from "@/components/parley/ui/button"

const MANY: FormQuestion = { id: "many", kind: "slider", title: "", min: 0, max: 2000, step: 50, unit: "a month" }
const count = (n: number) => n.toLocaleString("en-US")

function ParleySitePrices() {
  const [visit, say] = useVisit()
  const router = useRouter()
  const [cycle, setCycle] = React.useState<ParleyCycle>("monthly")
  const many = visit.prices === undefined ? undefined : Number(visit.prices.replace(/\D/g, ""))
  const fits = PLANS.find((one) => (many ?? 0) <= PLAN_LIMITS[one.id])!
  const plans = PLANS.map((one) => ({ ...one, suggested: many !== undefined ? one.id === fits.id : one.suggested }))
  const cost = monthlyPrice(fits, cycle)

  function pick(plan: ParleyPlan) {
    const next = plan.id === "free" ? undefined : paths.checkout(plan.id, cycle)
    keepPlan(next)
    router.push(next ? `${signUp}&next=${encodeURIComponent(next)}` : signUp)
  }

  return (
    <>
      <SiteAsk
        page="prices"
        text="Your best guess is fine. You can change the plan on any day."
        question={MANY}
        value={many}
        onValueChange={(value) => say("prices", `${count(Number(value))} a month`)}
        aside={
          <p role="status" className="pb-1 text-[20px] leading-relaxed text-ink-2 lg:text-end">
            <><span className="block text-[clamp(40px,5vw,72px)] leading-none font-medium tracking-[-0.04em] text-ink">{many === undefined ? "$0" : price(cost)}</span><span className="mt-3 block">{many === undefined ? `Free as long as it is ${PLAN_LIMITS.free} a month or less.` : `${fits.name} fits. It has room for ${count(PLAN_LIMITS[fits.id])}.`}</span></>
          </p>
        }
      />
      <div className={cn(room, "pt-16 md:pt-24")}>
        <ParleyPlans plans={plans} cycle={cycle} onCycleChange={setCycle} onPick={pick} className="text-[16px]" />
      </div>

      <SiteSection className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <SiteTitle>Before you ask us.</SiteTitle>
        <dl className="grid gap-10">
          {[...PLAN_QUESTIONS, { question: "What counts as an answer?", answer: "A form that somebody finished. People who stop halfway cost you nothing, and you still see how far they came." }].map((one) => (
            <div key={one.question}>
              <dt className="text-[23px] leading-snug font-medium tracking-[-0.015em]">{one.question}</dt>
              <dd className="mt-2.5 max-w-[54ch] text-[17px] leading-relaxed text-ink-2">{one.answer}</dd>
            </div>
          ))}
        </dl>
      </SiteSection>
      <Sent />
    </>
  )
}

/* The last page of this website's form: what they answered on the way. */
function Sent() {
  const [visit, say] = useVisit()
  const said = SITE_PAGES.filter((one) => visit[one.id])
  const open = SITE_PAGES.find((one) => !visit[one.id])
  return (
    <SiteSection>
      <SiteTitle className="max-w-[15ch]">{!said.length ? "That was the last question." : open ? "Here is what you said so far." : "You finished a form."}</SiteTitle>
      <SiteText className="mt-5">{!said.length ? "You have not answered one yet. Any of them is a good start." : open ? `${said.length} of ${SITE_PAGES.length} answered. It stays in this tab and goes nowhere.` : "All nine, and it did not feel like one. It stays in this tab and goes nowhere."}</SiteText>
      {said.length > 0 && (
        <dl className="mt-12 grid gap-x-16 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {said.map((one) => (
            <div key={one.id}>
              <dt className="text-[16px] text-ink-2">{one.ask}</dt>
              <dd className="mt-1.5 text-[24px] leading-tight font-medium tracking-[-0.015em] break-words">{visit[one.id]}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-12 flex flex-wrap gap-3">
        {open && <ParleyButton asChild className={bigButton}><Link href={sitePath(open.id)}>{open.ask}</Link></ParleyButton>}
        {said.length > 0 && <ParleyButton kind="outline" className={bigButton} onClick={() => (said.forEach((one) => say(one.id, "")), document.getElementById("page")?.focus({ preventScroll: true }))}>Forget my answers</ParleyButton>}
      </div>
    </SiteSection>
  )
}

export { ParleySitePrices }

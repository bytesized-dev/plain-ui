"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import type { FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/icons/check"
import { PLANS, PLAN_LIMITS, PLAN_QUESTIONS } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { monthlyPrice, price, type ParleyCycle, type ParleyPlan } from "@/components/parley/blocks/plans"
import { signUp } from "@/components/parley/site/frame"
import { SITE_PAGES, sitePath } from "@/components/parley/site/pages"
import { bigButton, room, SiteAsk, SiteSection, SiteText, SiteTitle, voice } from "@/components/parley/site/parts"
import { keepPlan, useVisit } from "@/components/parley/site/visit"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleySegment } from "@/components/parley/ui/segment"

const MANY: FormQuestion = { id: "many", kind: "slider", title: "", min: 0, max: 2000, step: 50, unit: "a month" }
/* What the large number stands for. */
const per = (plan: ParleyPlan, cycle: ParleyCycle) => (plan.price.monthly ? `${plan.perSeat ? "For each person, a month" : "A month"}${cycle === "yearly" ? ", paid once a year" : ""}` : "For as long as you like")
const count = (n: number) => n.toLocaleString("en-US")

function ParleySitePrices() {
  const [visit, say] = useVisit()
  const router = useRouter()
  const [cycle, setCycle] = React.useState<ParleyCycle>("monthly")
  const many = visit.prices === undefined ? undefined : Number(visit.prices.replace(/\D/g, ""))
  const fits = PLANS.find((one) => (many ?? 0) <= PLAN_LIMITS[one.id])!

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
        value={many ?? PLAN_LIMITS.free}
        onValueChange={(value) => say("prices", `${count(Number(value))} a month`)}
        beside={
          <div className="rounded-[28px] bg-fill p-7 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className={cn(voice, "text-[34px] leading-none")}>{fits.name}</h2>
              <ParleySegment label="Pay by" options={[{ value: "monthly", label: "By month" }, { value: "yearly", label: "By year" }]} value={cycle} onValueChange={setCycle} />
            </div>
            <p className={cn(voice, "mt-8 text-[clamp(72px,9vw,144px)] leading-[0.85] tracking-[-0.05em] tabular-nums")}>{price(monthlyPrice(fits, cycle))}</p>
            <p className="mt-5 text-[18px] text-ink-2">{per(fits, cycle)}</p>
            <p role="status" className="mt-8 text-[18px]">{many === undefined ? `Free as long as it is ${PLAN_LIMITS.free} a month or less.` : `${fits.name} fits. It has room for ${count(PLAN_LIMITS[fits.id])}.`}</p>
            <ul className="mt-5 grid gap-x-8 gap-y-2.5 text-[17px] text-ink-2 sm:grid-cols-2">{fits.features.slice(1).map((one) => <li key={one} className="flex gap-2.5"><CheckIcon aria-hidden play="none" className="mt-1 size-4.5 shrink-0 text-brand" />{one}</li>)}</ul>
            <ParleyButton className={cn(bigButton, "mt-9 w-full")} onClick={() => pick(fits)}>Get {fits.name}</ParleyButton>
          </div>
        }
      />
      <div className={cn(room, "pt-10 md:pt-14")}>
        <ul aria-label="The other plans" className="grid gap-x-16 gap-y-8 md:grid-cols-2">
          {PLANS.filter((one) => one !== fits).map((one) => (
            <li key={one.id} className="flex items-center justify-between gap-6">
              <div className="min-w-0">
                <h3 className="text-[23px] leading-snug font-medium tracking-[-0.015em]">{one.name}, {price(monthlyPrice(one, cycle))}</h3>
                <p className="mt-1 text-[17px] text-ink-2">{one.features[0]}{one.perSeat && ", and the price is for each person"}.</p>
              </div>
              <ParleyButton kind="outline" className={cn(bigButton, "shrink-0")} onClick={() => pick(one)}>Get {one.name}</ParleyButton>
            </li>
          ))}
        </ul>
      </div>

      <SiteSection className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <SiteTitle>Before you ask us.</SiteTitle>
        <dl className="grid gap-10">
          {[...PLAN_QUESTIONS, { question: "What counts as an answer?", answer: "A form that somebody finished. People who stop halfway cost you nothing, and you still see where they stopped." }].map((one) => (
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
            <div key={one.id} className="min-w-0">
              <dt className="text-[16px] text-ink-2">{one.ask}</dt>
              <dd className="mt-1.5 text-[24px] leading-tight font-medium tracking-[-0.015em] wrap-anywhere">{visit[one.id]}</dd>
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

"use client"

import * as React from "react"

import { automationMail, type FormAutomation, type FormAutomationStep } from "@/lib/form-automation"
import type { FormContactEvent } from "@/lib/form-contacts"
import { THEMES } from "@/components/parley/app/themes"
import { ParleyAutomationSteps } from "@/components/parley/blocks/automation-steps"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { ParleyPersonTimeline } from "@/components/parley/blocks/person-timeline"
import { studio } from "@/components/parley/site/sample"

const ADA = { name: "Ada Costa", email: "ada.costa@example.com", company: "" }
const kiln = THEMES.find((one) => one.id === "kiln")!
const mailLook = { by: "Fernhill Studio", theme: { ...kiln, picture: undefined }, linkOf: () => "https://forms.fernhill.example/find-your-clay" }
type Plan = Pick<FormAutomation, "start" | "steps">

function Mail({ mail }: { mail: Extract<FormAutomationStep, { kind: "mail" }> }) {
  return <ParleyMailPreview mail={React.useMemo(() => automationMail(mail, ADA, mailLook), [mail])} />
}

function Steps({ plan, onChange }: { plan: Plan; onChange: (change: Partial<Plan>) => void }) {
  return <ParleyAutomationSteps automation={plan} forms={studio().forms} groups={[{ id: "regulars", name: "Regulars" }, { id: "shops", name: "Shops" }]} mail={mailLook} person={ADA} owner="jo@example.com" onChange={onChange} />
}

function Person({ subject, days }: { subject: string; days: number }) {
  const ago = (many: number) => {
    const day = new Date()
    day.setDate(day.getDate() - many)
    return day.toISOString()
  }
  const events: FormContactEvent[] = [
    { id: "e3", at: ago(2), kind: "answer", formId: "clay", answerId: "a3" },
    { id: "e2", at: ago(4), kind: "mail", formId: "clay", automationId: "before-class", subject: subject.replace("{first name}", "Ada") },
    { id: "e1", at: ago(4 + days), kind: "answer", formId: "spring", answerId: "a1" },
    { id: "e0", at: ago(96), kind: "answer", formId: "next", answerId: "a0" },
  ]
  return (
    <div>
      <h3 className="text-[clamp(28px,3vw,40px)] leading-tight font-medium tracking-[-0.02em]">{ADA.name}</h3>
      <p className="mt-1 mb-9 text-[17px] text-ink-2">{ADA.email}</p>
      <ParleyPersonTimeline events={events} addedAt={ago(96)} from="form" nameOf={(event) => (event.automationId ? "Before the first class" : studio().forms.find((one) => one.id === event.formId)!.name)} hrefOf={() => "#page"} onNavigate={() => {}} />
    </div>
  )
}

export { Mail, Person, Steps }

"use client"

import * as React from "react"

import { automationNumbers, type FormAutomationStep, type FormRun } from "@/lib/form-automation"

const count = (n: number) => n.toLocaleString("en-US")
const part = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "0%")

/** How an automation does: where people are, and how many opened each email and pressed its button. */
function ParleyAutomationNumbers({ steps, runs }: { steps: FormAutomationStep[]; runs: FormRun[] }) {
  const numbers = React.useMemo(() => automationNumbers({ steps }, runs), [steps, runs])
  const tiles = [["Started", numbers.started], ["On the way", numbers.going], ["Finished", numbers.done], ["Ended early", numbers.left]] as const
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-(--card-radius) border border-line bg-surface p-4 sm:flex sm:flex-wrap sm:gap-x-14 sm:p-5">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse justify-end gap-1">
            <dt className="text-[13px] text-ink-2">{label}</dt>
            <dd className="text-[24px] leading-tight font-medium tracking-[-0.02em]">{count(value)}</dd>
          </div>
        ))}
      </dl>
      <section aria-label="Emails" className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <h2 className="text-[15px] font-semibold">Emails</h2>
        {numbers.mails.length === 0 && <p className="text-ink-2">This automation sends no emails.</p>}
        <ul className="grid gap-3">
          {numbers.mails.map((mail) => {
            const step = steps.find((one) => one.id === mail.stepId)
            const rows = [["Sent", mail.sent], ["Opened", mail.opened], ["Pressed the button", mail.clicked]] as const
            return (
              <li key={mail.stepId} className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="min-w-0 font-medium wrap-anywhere">{(step?.kind === "mail" && step.subject) || "No subject yet"}</h3>
                  {mail.failed > 0 && <p className="text-[13px] text-danger-ink">{count(mail.failed)} not sent</p>}
                </div>
                <dl className="grid gap-2.5">
                  {rows.filter(([label]) => label !== "Pressed the button" || (step?.kind === "mail" && step.formId)).map(([label, n]) => (
                    <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5">
                      <dt className="text-[13.5px]">{label}</dt>
                      <dd className="text-[13px] text-ink-2 tabular-nums">{count(n)}{label !== "Sent" && `, ${part(n, mail.sent)}`}</dd>
                      <dd aria-hidden className="col-span-2 h-2 rounded-e-[4px] bg-fill">
                        <div className="h-full rounded-e-[4px] bg-brand forced-colors:bg-[CanvasText]" style={{ width: part(n, mail.sent) }} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            )
          })}
        </ul>
        {numbers.mails.length > 0 && <p className="text-[13px] text-ink-2">Some mail apps open an email by themselves, so fewer people may have read it.</p>}
      </section>
    </div>
  )
}

export { ParleyAutomationNumbers }

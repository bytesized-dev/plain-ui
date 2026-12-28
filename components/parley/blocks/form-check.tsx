"use client"

import * as React from "react"

import type { FormCheck, FormFinding } from "@/lib/form-check"
import { CircleAlertIcon } from "@/components/icons/circle-alert"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { InfoIcon } from "@/components/icons/info"
import { ParleyButton } from "@/components/parley/ui/button"

/** What makes a form hard to answer for some people, each with why it matters and a way to put it right. What is fine is listed under it. */
function ParleyFormCheck({ checks, onShow, onFix }: { checks: FormCheck[]; /** Opens the part it is about. It is empty for the look of the form. */ onShow: (about: string) => void; onFix: (finding: FormFinding) => void }) {
  const found = checks.flatMap((one) => one.findings).sort((a, b) => Number(b.level === "must") - Number(a.level === "must"))
  const fine = checks.filter((one) => !one.findings.length)
  const must = found.filter((one) => one.level === "must").length
  const head = React.useRef<HTMLHeadingElement>(null)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <section aria-label="To put right" className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div role="status">
          <h2 ref={head} tabIndex={-1} className="text-[17px] font-medium outline-none">{found.length ? `${found.length} ${found.length === 1 ? "thing" : "things"} to look at` : "Everyone can answer this form"}</h2>
          <p className="text-ink-2">{must ? `${must === 1 ? "One of them keeps" : `${must} of them keep`} someone from answering.` : found.length ? "People can answer it, but these make it harder." : "A machine finds about half of what can go wrong. Try it once with only the keyboard, too."}</p>
        </div>
        {found.length > 0 && (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
            {found.map((one) => (
              <li key={one.id} className="flex flex-wrap items-start gap-x-3 gap-y-3 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
                <span className={one.level === "must" ? "mt-0.5 text-danger-ink" : "mt-0.5 text-warn-ink"}>
                  {one.level === "must" ? <CircleAlertIcon aria-hidden play="none" className="size-5" /> : <InfoIcon aria-hidden play="none" className="size-5" />}
                </span>
                <div className="min-w-0 flex-1 basis-60 leading-snug wrap-anywhere">
                  <h3 className="font-medium">{one.title}</h3>
                  <p className="mt-0.5 text-ink-2">{one.why}</p>
                </div>
                <div className="flex gap-2">
                  <ParleyButton kind="outline" size="sm" aria-label={`Show: ${one.title}`} onClick={() => onShow(one.about)}>Show</ParleyButton>
                  {one.fixed && (
                    <ParleyButton
                      size="sm"
                      aria-label={`Fix: ${one.title}`}
                      onClick={() => {
                        onFix(one)
                        head.current?.focus()
                      }}
                    >
                      Fix it
                    </ParleyButton>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {fine.length > 0 && (
        <section aria-label="Fine" className="grid gap-3">
          <h2 className="text-[15px] font-semibold">Fine already</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {fine.map((one) => (
              <li key={one.id} className="flex items-center gap-2.5">
                <CircleCheckIcon aria-hidden play="none" className="size-4 shrink-0 text-ok-ink" />
                {one.name}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export { ParleyFormCheck }

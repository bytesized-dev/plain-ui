"use client"

import * as React from "react"

import { dropOff, nameIn, type FormAnswer, type FormContent } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ParleyNotice } from "@/components/parley/ui/notice"

const count = (n: number) => n.toLocaleString("en-US")

/** How many people came to each question, and where they stopped. */
function ParleyDropOff({ content, answers }: { content: FormContent; answers: FormAnswer[] }) {
  const steps = React.useMemo(() => dropOff(content, answers), [content, answers])
  const most = Math.max(1, ...steps.map((step) => step.seen))
  /* A share of a few people says nothing, so the worst place needs at least three who left. */
  const worst = steps.filter((step) => step.left >= 3).sort((a, b) => b.share - a.share)[0]
  return (
    <section aria-label="Where people stop" className="grid gap-4">
      {worst && (
        <ParleyNotice title={`Most people stop at "${nameIn(worst.question.title, content)}"`}>
          {count(worst.left)} of the {count(worst.seen)} who saw it went no further.{worst.question.required ? " Try letting people skip it." : worst === steps.at(-1) ? " Try a shorter question, or leave it out." : " Try a shorter question, or put it later."}
        </ParleyNotice>
      )}
      <ol className="divide-y divide-line rounded-(--card-radius) border border-line bg-surface">
        {steps.map(({ question, seen, left, share }, n) => (
          <li key={question.id} className="grid gap-2 px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 leading-snug">
              <p className="min-w-0 wrap-anywhere">
                {n + 1}. {nameIn(question.title, content)}
              </p>
              <p className="text-[13px] text-ink-2 tabular-nums">
                {count(seen)} saw it, <span className={cn(question.id === worst?.question.id && "font-medium text-danger-ink")}>{left ? `${count(left)} stopped (${Math.round(share * 100)}%)` : "nobody stopped"}</span>
              </p>
            </div>
            <div aria-hidden className="h-2 rounded-e-[4px] bg-fill">
              <div className="h-full rounded-e-[4px] bg-brand forced-colors:bg-[CanvasText]" style={{ width: `${(seen / most) * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export { ParleyDropOff }

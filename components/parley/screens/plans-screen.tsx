"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { XIcon } from "@/components/icons/x"
import { ParleyPlans } from "@/components/parley/blocks/plans"

/** The plans on a page of their own, with a cross that goes back. */
function ParleyPlansScreen({ title, closeHref, onNavigate, questions = [], ...plans }: Omit<React.ComponentProps<typeof ParleyPlans>, "className"> & { title: string; closeHref: string; onNavigate?: (href: string) => void; /** Answers to what people ask before they pay. */ questions?: { question: string; answer: string }[] }) {
  return (
    <main className="min-h-dvh bg-page px-4 py-5 sm:px-8">
      <a href={closeHref} aria-label="Close the plans" onClick={(event) => followLink(event, closeHref, onNavigate)} className="ms-auto grid size-10 place-items-center rounded-[10px] text-ink-2 hover:bg-hover hover:text-ink focus-ring">
        <XIcon className="size-5" />
      </a>
      <div className="mx-auto grid max-w-[1040px] gap-8 pt-4 pb-16">
        <h1 className="text-center text-[32px] leading-tight font-medium tracking-[-0.02em] text-balance">{title}</h1>
        <ParleyPlans {...plans} />
        {questions.length > 0 && (
          <dl className="mx-auto mt-6 grid max-w-[640px] gap-6">
            {questions.map(({ question, answer }) => (
              <div key={question} className="grid gap-1">
                <dt className="text-[15px] font-medium">{question}</dt>
                <dd className="text-ink-2">{answer}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </main>
  )
}

export { ParleyPlansScreen }

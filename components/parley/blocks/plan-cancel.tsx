"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { XIcon } from "@/components/icons/x"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChoice } from "@/components/parley/ui/chips"
import { ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { FieldError } from "@/components/ui/field"

type ParleyLeaving = { /** The id of a reason. Nobody has to give one. */ reason?: string; words?: string }

/** Stops a plan in one page: why, if they want to say, what goes away, and a smaller plan if there is one. The way out is never hidden. */
function ParleyPlanCancel({ planName, until, reasons, loses, offer, keepHref, onCancel, onNavigate }: { planName: string; /** The day it is paid to, written out. */ until: string; reasons: { id: string; label: string }[]; /** What stops then, in their own numbers. */ loses: string[]; offer?: { title: string; text: string; href: string; action: string }; keepHref: string; onCancel: (why: ParleyLeaving) => SaveAnswer; onNavigate?: (href: string) => void }) {
  const [reason, setReason] = React.useState("")
  const [words, setWords] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const link = (href: string) => ({ href, onClick: (event: React.MouseEvent<HTMLAnchorElement>) => followLink(event, href, onNavigate) })
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        if (pending) return
        setPending(true)
        setError("")
        const done = await attempt(() => onCancel({ ...(reason && { reason }), ...(words.trim() && { words: words.trim() }) }), "It was not cancelled. Try again.")
        setPending(false)
        if (!done.ok) setError(done.message)
      }}
      className="grid grid-cols-[minmax(0,1fr)] gap-8"
    >
      <section aria-label="What stops" className="grid gap-3">
        <h2 className="text-[17px] font-medium">What stops on {until}</h2>
        <ul className="grid gap-2.5">
          {loses.map((one) => (
            <li key={one} className="flex gap-2.5 leading-snug">
              <XIcon aria-hidden play="none" className="mt-0.5 size-4 shrink-0 text-danger-ink" />
              {one}
            </li>
          ))}
        </ul>
        <p className="text-ink-2">Your forms and their answers stay, and you keep {planName} until that day.</p>
      </section>
      {offer && (
        <ParleyNotice title={offer.title} action={<ParleyButton asChild kind="outline" size="sm"><a {...link(offer.href)}>{offer.action}</a></ParleyButton>}>{offer.text}</ParleyNotice>
      )}
      <section aria-label="Why" className="grid gap-3">
        <h2 className="text-[17px] font-medium">Why do you stop?</h2>
        <p className="-mt-2 text-ink-2">You don&apos;t have to say. It helps us.</p>
        <ParleyChoice label="Why do you stop?" value={reason} onValueChange={setReason} chips={reasons} className="grid sm:grid-cols-2" />
        <ParleyTextArea label="Anything else?" value={words} maxLength={1000} onChange={(event) => setWords(event.target.value)} />
      </section>
      <FieldError>{error}</FieldError>
      <div className="flex flex-wrap gap-3">
        <ParleyButton asChild size="lg"><a {...link(keepHref)}>Keep {planName}</a></ParleyButton>
        <ParleyButton type="submit" size="lg" kind="outline" pending={pending} className="text-danger-ink">Cancel the plan</ParleyButton>
      </div>
    </form>
  )
}

export { ParleyPlanCancel, type ParleyLeaving }

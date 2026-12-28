"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormSentMail } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySearch } from "@/components/parley/ui/field"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"

const KINDS: Record<FormSentMail["kind"], string> = { thanks: "To the person who answered", news: "To you", invite: "Invite", test: "Test", auto: "Automation" }
const STATES = { sent: { label: "Sent", tone: "neutral" }, opened: { label: "Opened", tone: "ok" }, failed: { label: "Did not arrive", tone: "danger" } } as const
const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
const PAGE = 25

/** The emails that went out, the newest first. One that did not arrive says why and can be sent once more. */
function ParleySentMails({ mails, onAgain, className }: { mails: FormSentMail[]; onAgain?: (id: string) => SaveAnswer; className?: string }) {
  const [only, setOnly] = React.useState<"all" | "failed">("all")
  const [query, setQuery] = React.useState("")
  const [shown, setShown] = React.useState(PAGE)
  const [pending, setPending] = React.useState("")
  const root = React.useRef<HTMLDivElement>(null)
  const asked = query.trim().toLowerCase()
  const found = mails.filter((one) => (only === "all" || one.state === "failed") && (!asked || `${one.to} ${one.subject}`.toLowerCase().includes(asked)))
  const failed = mails.filter((one) => one.state === "failed").length

  async function again(mail: FormSentMail) {
    if (pending) return
    setPending(mail.id)
    const done = await attempt(() => onAgain!(mail.id), "It was not sent. Try again.")
    setPending("")
    /* The button goes away once it worked. */
    if (done.ok) root.current?.focus()
    if (done.ok) toast.success(`Sent to ${mail.to} again`)
    else toast.error(done.message)
  }

  if (!mails.length)
    return (
      <ParleyEmpty title="No email has gone out yet" className={className}>
        The first one shows up here when someone answers your form.
      </ParleyEmpty>
    )
  return (
    <div ref={root} tabIndex={-1} className={cn("grid grid-cols-[minmax(0,1fr)] gap-4 outline-none", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <ParleySearch label="Find an address or a subject" className="min-w-52 flex-1" value={query} onChange={(event) => (setQuery(event.target.value), setShown(PAGE))} />
        <ParleySegment label="Which emails" options={[{ value: "all", label: "All" }, { value: "failed", label: `Did not arrive (${failed})` }]} value={only} onValueChange={(next) => (setOnly(next), setShown(PAGE))} />
      </div>
      <p role="status" className="sr-only">{found.length} emails</p>
      {found.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {found.slice(0, shown).map((mail) => (
            <li key={mail.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="truncate font-medium">{mail.to}</p>
                <p className="truncate text-[13px] text-ink-2">{mail.subject}</p>
                {mail.state === "failed" && mail.why && <p className="mt-0.5 text-[13px] text-danger-ink">{mail.why}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-2">
                <span>{KINDS[mail.kind]}</span>
                <span className="tabular-nums">{when.format(new Date(mail.at))}</span>
                <ParleyTag tone={STATES[mail.state].tone}>{STATES[mail.state].label}</ParleyTag>
                {mail.state === "failed" && onAgain && (
                  <ParleyButton kind="outline" size="sm" pending={pending === mail.id} aria-label={`Send to ${mail.to} again`} onClick={() => void again(mail)}>
                    Send again
                  </ParleyButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-ink-2">{asked ? "No email has these words." : "Every email arrived."}</p>
      )}
      {found.length > shown && (
        <ParleyButton kind="quiet" className="w-fit" onClick={() => setShown(shown + PAGE)}>
          Show more
        </ParleyButton>
      )}
    </div>
  )
}

export { ParleySentMails }

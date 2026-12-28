"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormInvite } from "@/lib/form-model"
import { SendIcon } from "@/components/icons/send"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyTag } from "@/components/parley/ui/tag"
import { FieldError } from "@/components/ui/field"
import { toast } from "@/components/ui/toast"

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })
const SHOWN = 6

/** Says who got it. Someone who asked for no more emails is left out. */
function sentTo(emails: string[], sent = emails.length) {
  const left = emails.length - sent
  const said = emails.length === 1 ? `Sent to ${emails[0]}` : `Sent to ${sent === 1 ? "1 person" : `${sent} people`}`
  return left > 0 ? `${said}. ${left} asked for no more emails.` : said
}

/** Sends the form by email. It may answer `{ sent }`, when some were left out. It shows who has answered. */
function ParleyInvites({ invites = [], onSend, most = 200, disabled = false }: { invites?: FormInvite[]; onSend: (emails: string[], note: string) => SaveAnswer; /** How many addresses go in one time. */ most?: number; /** The form is not out yet. */ disabled?: boolean }) {
  const [text, setText] = React.useState("")
  const [note, setNote] = React.useState("")
  const [wrong, setWrong] = React.useState("")
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [all, setAll] = React.useState(false)
  const box = React.useRef<HTMLTextAreaElement>(null)
  const shown = all ? invites : invites.slice(0, SHOWN)

  async function send(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    const emails = [...new Set(text.toLowerCase().split(/[\s,;]+/).filter(Boolean))]
    const bad = emails.filter((one) => !EMAIL.test(one))
    const problem = !emails.length ? "Write at least one email address." : bad.length ? `This is not an email address: ${bad.slice(0, 3).join(", ")}` : emails.length > most ? `Send to at most ${most} people at a time. You have ${emails.length}.` : ""
    setWrong(problem)
    setError("")
    if (problem) return box.current?.focus()
    setPending(true)
    const sent = await attempt(() => onSend(emails, note.trim()), "Nothing was sent. Try again.")
    setPending(false)
    if (!sent.ok) return setError(sent.message)
    setText("")
    setNote("")
    toast.success(sentTo(emails, (sent.value as { sent?: number } | undefined)?.sent))
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
      <div className="grid gap-1.5">
        <h2 className="text-[15px] font-semibold">Send it by email</h2>
        <p className="text-ink-2">Each person gets a link of their own, so you see who has answered.</p>
      </div>
      <form noValidate onSubmit={send} className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <ParleyTextArea ref={box} label="To" placeholder="One address, or many with a space or a comma between them" error={wrong} value={text} disabled={disabled} autoCapitalize="none" spellCheck={false} inputClassName="min-h-16" onChange={(event) => (setText(event.target.value), setWrong(""))} />
        <ParleyTextArea label="A few words from you" hint="You can leave it empty." maxLength={600} value={note} disabled={disabled} inputClassName="min-h-16" onChange={(event) => setNote(event.target.value)} />
        <FieldError>{error}</FieldError>
        <ParleyButton type="submit" kind="outline" pending={pending} disabled={disabled} className="w-fit">
          <SendIcon />
          Send
        </ParleyButton>
      </form>
      {invites.length > 0 && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-1 border-t border-line pt-4">
          <h3 className="text-[13px] font-medium text-ink-2">
            {invites.filter((one) => one.answered).length} of {invites.length} answered
          </h3>
          <ul className="divide-y divide-line">
            {shown.map((one) => (
              <li key={one.id} className="flex min-h-11 items-center gap-3 py-1.5">
                <span className="min-w-0 flex-1 truncate">{one.email}</span>
                <span className="text-[13px] whitespace-nowrap text-ink-2">{day.format(new Date(one.sentAt))}</span>
                <ParleyTag tone={one.answered ? "ok" : "neutral"}>{one.answered ? "Answered" : "Sent"}</ParleyTag>
              </li>
            ))}
          </ul>
          {invites.length > SHOWN && (
            <ParleyButton kind="quiet" size="sm" className="w-fit" onClick={() => setAll(!all)}>
              {all ? "Show fewer" : `Show all ${invites.length}`}
            </ParleyButton>
          )}
        </div>
      )}
    </div>
  )
}

export { ParleyInvites, sentTo }

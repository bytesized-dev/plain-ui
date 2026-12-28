"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import type { FormContact, FormContactEvent } from "@/lib/form-contacts"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { ClockIcon } from "@/components/icons/clock"
import { MailIcon } from "@/components/icons/mail"
import { SendIcon } from "@/components/icons/send"
import { UserPlusIcon } from "@/components/icons/user-plus"
import { ParleyButton } from "@/components/parley/ui/button"

const time = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
const FROM: Record<FormContact["from"], string> = { form: "Came in with an answer", file: "Came in with a file", hand: "Added by hand" }
const ICONS = { answer: CircleCheckIcon, started: ClockIcon, invite: SendIcon, mail: MailIcon }
const WORDS = { answer: "Answered", started: "Started", invite: "Got an invite to", mail: "Got an email about" }
const SHOWN = 15

/** What happened between you and one person, down to the day they came in. */
function ParleyPersonTimeline({ events, addedAt, from, nameOf, hrefOf, onNavigate }: { events: FormContactEvent[]; addedAt: string; from: FormContact["from"]; /** The name of its form, or of the automation that sent an email. */ nameOf: (event: FormContactEvent) => string; /** Where an answer is, or what an email came from. */ hrefOf: (event: FormContactEvent) => string; onNavigate?: (href: string) => void }) {
  const [all, setAll] = React.useState(false)
  const list = React.useRef<HTMLOListElement>(null)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <ol ref={list} tabIndex={-1} className="grid grid-cols-[minmax(0,1fr)] outline-none">
        {(all ? events : events.slice(0, SHOWN)).map((event) => {
          const href = hrefOf(event)
          return (
            <Line key={`${event.kind}-${event.id}`} icon={ICONS[event.kind]} at={event.at}>
              {event.automationId ? "Got an email from" : WORDS[event.kind]}{" "}
              <a href={href} onClick={(press) => followLink(press, href, onNavigate)} className="rounded-[4px] font-medium underline-offset-4 hover:underline focus-ring">{nameOf(event)}</a>
              {event.kind === "started" && <span className="text-ink-2"> and stopped</span>}
              {event.subject && <span className="block truncate text-[13.5px] text-ink-2">{event.subject}</span>}
              {event.failed && <span className="block text-[13.5px] text-danger-ink">It did not arrive. {event.failed}</span>}
            </Line>
          )
        })}
        {(all || events.length <= SHOWN) && <Line icon={UserPlusIcon} at={addedAt} last>{FROM[from]}</Line>}
      </ol>
      {!all && events.length > SHOWN && (
        <ParleyButton kind="outline" className="w-fit" onClick={() => (setAll(true), list.current?.focus())}>
          Show all {events.length}
        </ParleyButton>
      )}
    </div>
  )
}

function Line({ icon: Icon, at, last = false, children }: { icon: React.ElementType; at: string; last?: boolean; children: React.ReactNode }) {
  return (
    <li className="relative flex min-w-0 gap-3 pb-5 last:pb-0">
      {!last && <span aria-hidden className="absolute start-[15px] top-8 bottom-0 w-px bg-line" />}
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-(--tint) text-(--tint-ink) [&_svg]:size-4">
        <Icon play="none" />
      </span>
      <div className="min-w-0 flex-1 pt-1 leading-snug">
        <div className="min-w-0 wrap-anywhere">{children}</div>
        <time dateTime={at} className="mt-0.5 block text-[13px] text-ink-2 tabular-nums">{time.format(new Date(at))}</time>
      </div>
    </li>
  )
}

export { ParleyPersonTimeline }

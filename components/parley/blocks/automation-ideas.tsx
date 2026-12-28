"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormAutomationKind } from "@/lib/form-automation"
import { BellIcon } from "@/components/icons/bell"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import { ClockIcon } from "@/components/icons/clock"
import { FilterIcon } from "@/components/icons/filter"
import { MailIcon } from "@/components/icons/mail"
import { PlusIcon } from "@/components/icons/plus"
import { UsersIcon } from "@/components/icons/users"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

/** The kinds of steps, with the words and the icon of each. */
const AUTOMATION_KINDS: { kind: FormAutomationKind; label: string; icon: React.ReactNode }[] = [
  { kind: "mail", label: "Send an email", icon: <MailIcon /> },
  { kind: "wait", label: "Wait", icon: <ClockIcon /> },
  { kind: "only", label: "Only go on if", icon: <FilterIcon /> },
  { kind: "group", label: "Change their groups", icon: <UsersIcon /> },
  { kind: "tell", label: "Tell me", icon: <BellIcon /> },
]

type ParleyAutomationIdea = { id: string; name: string; about: string; steps: { kind: FormAutomationKind }[] }

/** Automations to start from, each with its steps as small icons, and an empty one in front. */
function ParleyAutomationIdeas({ ideas, onPick }: { ideas: ParleyAutomationIdea[]; /** Gets nothing for the empty one. */ onPick: (id?: string) => SaveAnswer }) {
  const [pending, setPending] = React.useState<string>()
  async function pick(id?: string) {
    if (pending !== undefined) return
    setPending(id ?? "")
    const done = await attempt(() => onPick(id), "It was not made. Try again.")
    setPending(undefined)
    if (!done.ok) toast.error(done.message)
  }
  const card = "flex h-full w-full cursor-pointer flex-col items-start gap-4 rounded-(--card-radius) border bg-surface p-5 text-start transition-colors hover:border-line-strong focus-ring"
  const chip = "grid size-9 shrink-0 place-items-center rounded-[11px] [&_svg]:size-4"
  return (
    <ul aria-label="Automations to start from" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li>
        <button type="button" aria-busy={pending === "" || undefined} onClick={() => void pick()} className={`${card} border-dashed border-line-strong`}>
          <span aria-hidden className={`${chip} bg-ink text-page`}>{pending === "" ? <Spinner className="size-4" /> : <PlusIcon play="none" />}</span>
          <span className="grid gap-1">
            <span className="text-[15px] font-medium">Start with nothing</span>
            <span className="text-ink-2">Pick what starts it, then add your own steps.</span>
          </span>
        </button>
      </li>
      {ideas.map((one) => (
        <li key={one.id}>
          <button type="button" aria-busy={pending === one.id || undefined} onClick={() => void pick(one.id)} className={`${card} border-line`}>
            <span aria-hidden className="flex items-center gap-1 text-ink-3">
              {pending === one.id ? (
                <span className={chip}><Spinner className="size-4" /></span>
              ) : (
                one.steps.map((step, n) => (
                  <React.Fragment key={n}>
                    {n > 0 && <ChevronRightIcon play="none" className="size-3" />}
                    <span className={`${chip} bg-(--tint) text-(--tint-ink)`}>{AUTOMATION_KINDS.find((kind) => kind.kind === step.kind)?.icon}</span>
                  </React.Fragment>
                ))
              )}
            </span>
            <span className="grid gap-1">
              <span className="text-[15px] font-medium">{one.name}</span>
              <span className="text-ink-2">{one.about}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export { AUTOMATION_KINDS, ParleyAutomationIdeas, type ParleyAutomationIdea }

"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormRun } from "@/lib/form-automation"
import { callName, findContacts, type FormContact } from "@/lib/form-contacts"
import { ParleyRunSteps } from "@/components/parley/blocks/runs"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleySearch } from "@/components/parley/ui/field"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"

const MOST = 8
type Shared = { open: boolean; onOpenChange: (open: boolean) => void; people: FormContact[] }

const Person = ({ one }: { one: FormContact }) => (
  <>
    <ParleyAvatar name={callName(one)} size="sm" />
    <span className="min-w-0 flex-1 leading-snug">
      <span className="block truncate font-medium">{callName(one)}</span>
      {one.name && <span className="block truncate text-[13px] text-ink-2">{one.email}</span>}
    </span>
  </>
)

function Find({ people, query, onQuery, children }: { people: FormContact[]; query: string; onQuery: (query: string) => void; children: (one: FormContact) => React.ReactNode }) {
  const found = findContacts(people, { text: query, order: "name" })
  return (
    <div className="grid gap-3 p-1">
      <ParleySearch label="Search people" value={query} onChange={(event) => onQuery(event.target.value)} />
      <ul className="grid gap-0.5">
        {found.slice(0, MOST).map((one) => (
          <li key={one.id}>{children(one)}</li>
        ))}
      </ul>
      <p role="status" className="text-[13px] text-ink-2">{found.length > MOST ? `${found.length - MOST} more. Search to find them.` : found.length ? "" : "Nobody fits."}</p>
    </div>
  )
}

/** Shows what would happen to one person, all at once and without sending anything. */
function ParleyTryAutomation({ open, onOpenChange, people, onTry }: Shared & { onTry: (contactId: string) => Promise<FormRun | { error: string }> }) {
  const [query, setQuery] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const [run, setRun] = React.useState<FormRun>()
  const visit = React.useRef(0)
  /* The steps may have changed since the last try, so it opens on the people again. */
  const [was, setWas] = React.useState(open)
  if (open !== was) {
    setWas(open)
    if (open) setRun(undefined)
  }
  async function start(one: FormContact) {
    if (pending) return
    const mine = ++visit.current
    setPending(true)
    setError("")
    const answer = await onTry(one.id).catch(() => ({ error: "It did not work. Try again." }))
    /* Closed while it was on its way. */
    if (mine !== visit.current) return
    setPending(false)
    if ("error" in answer) setError(answer.error)
    else setRun(answer)
  }
  return (
    <ParleyDialog
      open={open}
      onOpenChange={(next) => {
        visit.current++
        setPending(false)
        setError("")
        onOpenChange(next)
      }}
      title={run ? `What ${run.name} would get` : "Try it with someone"}
      description={run ? "Nothing was sent. The waits are left out." : "Pick a person to see what would happen. Nothing is sent."}
      footer={run && <ParleyButton kind="outline" onClick={() => setRun(undefined)}>Pick someone else</ParleyButton>}
    >
      {run ? (
        <ParleyRunSteps run={run} times={false} />
      ) : (
        <>
          <Find people={people} query={query} onQuery={setQuery}>
            {(one) => (
              <button type="button" aria-disabled={pending || undefined} onClick={() => void start(one)} className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 py-1.5 text-start hover:bg-hover focus-ring aria-disabled:opacity-60">
                <Person one={one} />
              </button>
            )}
          </Find>
          <FieldError>{error}</FieldError>
        </>
      )}
    </ParleyDialog>
  )
}

/** Puts people into an automation by hand. */
function ParleyStartAutomation({ open, onOpenChange, people, onStart }: Shared & { onStart: (contactIds: string[]) => SaveAnswer }) {
  const [query, setQuery] = React.useState("")
  const [picked, setPicked] = React.useState<string[]>([])
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const id = React.useId()
  async function start() {
    if (pending) return
    if (!picked.length) return setError("Pick someone first.")
    setPending(true)
    setError("")
    const done = await attempt(() => onStart(picked), "It did not start. Try again.")
    setPending(false)
    if (!done.ok) return setError(done.message)
    setPicked([])
    onOpenChange(false)
  }
  return (
    <ParleyDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError("")
        onOpenChange(next)
      }}
      title="Start it for people"
      description="They go through every step from the start."
      footer={<ParleyButton pending={pending} onClick={start}>{picked.length > 1 ? `Start for ${picked.length} people` : "Start"}</ParleyButton>}
    >
      <Find people={people} query={query} onQuery={setQuery}>
        {(one) => (
          <label htmlFor={`${id}-${one.id}`} className="flex cursor-pointer items-center gap-3 rounded-[10px] px-2 py-1.5 hover:bg-hover">
            <Checkbox id={`${id}-${one.id}`} checked={picked.includes(one.id)} onCheckedChange={(on) => setPicked(on ? [...picked, one.id] : picked.filter((other) => other !== one.id))} />
            <Person one={one} />
          </label>
        )}
      </Find>
      <FieldError>{error}</FieldError>
    </ParleyDialog>
  )
}

export { ParleyStartAutomation, ParleyTryAutomation }

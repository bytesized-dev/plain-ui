"use client"

import * as React from "react"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import { sayStep, type FormAutomationStep, type FormRun } from "@/lib/form-automation"
import { UserPlusIcon } from "@/components/icons/user-plus"
import { AUTOMATION_KINDS } from "@/components/parley/blocks/automation-ideas"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const time = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
const say = (at: string) => time.format(new Date(at))
const STATES: Record<FormRun["state"], { label: string; tone?: "brand" | "ok" }> = { going: { label: "On the way", tone: "brand" }, done: { label: "Finished", tone: "ok" }, left: { label: "Ended early" }, out: { label: "Taken out" } }
const MAILS = { sent: "Sent", opened: "Opened", clicked: "Pressed the button" }
const PAGE = 25

type Names = { id: string; name: string }[]

/** Everyone who went through an automation, where they are now, and what happened to each. */
function ParleyRuns({ runs, steps, forms, groups, personHref, onNavigate, onStop }: { runs: FormRun[]; steps: FormAutomationStep[]; forms: Names; groups: Names; /** Leave it out for someone who is not there any more. */ personHref: (contactId: string) => string | undefined; onNavigate?: (href: string) => void; /** Takes someone out of it. */ onStop: (id: string) => SaveAnswer }) {
  const [state, setState] = React.useState("all")
  const [shown, setShown] = React.useState(PAGE)
  const [opened, setOpened] = React.useState<string>()
  const [open, setOpen] = React.useState(false)
  const [asking, setAsking] = React.useState(false)
  const steppedOut = React.useRef<HTMLDivElement>(null)
  const list = state === "all" ? runs : runs.filter((one) => one.state === state)
  const run = runs.find((one) => one.id === opened)
  const href = run && personHref(run.contactId)
  const now = (one: FormRun) => {
    const step = steps.find((step) => step.id === one.next)
    if (one.state === "going") return one.wakesAt ? `Goes on ${say(one.wakesAt)}` : step ? sayStep(step, forms, groups) : ""
    return one.log.at(-1)?.said ?? ""
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex min-h-(--control) flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-ink-2">{`${list.length.toLocaleString("en-US")} ${list.length === 1 ? "person" : "people"}`}</p>
        <ParleySelect label="Show" options={[{ value: "all", label: "Everyone" }, ...Object.entries(STATES).map(([value, one]) => ({ value, label: one.label }))]} value={state} onValueChange={(next) => (setState(next), setShown(PAGE))} className="w-40" />
      </div>
      {list.length === 0 ? (
        <ParleyEmpty title={runs.length ? "Nobody is here" : "Nobody went through it yet"}>{runs.length ? "Pick something else at the top." : "They show here as soon as it starts for someone."}</ParleyEmpty>
      ) : (
        <Table containerProps={{ tabIndex: 0, role: "region", "aria-label": "People in this automation", className: "rounded-(--card-radius) border border-line bg-surface" }} className="w-max min-w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="ps-4">Person</TableHead>
              <TableHead>How it is</TableHead>
              <TableHead>Last</TableHead>
              <TableHead>Started</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.slice(0, shown).map((one) => (
              <TableRow key={one.id}>
                <TableCell className="py-2 ps-4">
                  <button type="button" onClick={() => (setOpened(one.id), setOpen(true))} className="group flex max-w-72 min-w-0 cursor-pointer items-center gap-3 rounded-[8px] text-start focus-ring">
                    <ParleyAvatar name={one.name} size="sm" />
                    <span className="truncate font-medium underline-offset-4 group-hover:underline">{one.name}</span>
                  </button>
                </TableCell>
                <TableCell><ParleyTag tone={STATES[one.state].tone}>{STATES[one.state].label}</ParleyTag></TableCell>
                <TableCell className="max-w-80 truncate text-ink-2">{now(one)}</TableCell>
                <TableCell className="whitespace-nowrap text-ink-2 tabular-nums">{say(one.startedAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {list.length > shown && <ParleyButton kind="outline" className="justify-self-center" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, list.length - shown)} more</ParleyButton>}
      {run && (
        <ParleyDialog
          open={open}
          onOpenChange={setOpen}
          title={run.name}
          description={STATES[run.state].label}
          footer={
            <>
              {href && (
                <ParleyButton kind="outline" asChild>
                  <a href={href} onClick={(event) => followLink(event, href, onNavigate)}>See the person</a>
                </ParleyButton>
              )}
              {run.state === "going" && <ParleyButton kind="outline" className="text-danger-ink" onClick={() => setAsking(true)}>Take them out</ParleyButton>}
            </>
          }
        >
          {/* The button that asked is gone once they are out, so the keyboard goes on here. */}
          <div ref={steppedOut} tabIndex={-1} className="outline-none">
            <ParleyRunSteps run={run} />
          </div>
          {run.state === "going" && <p className="mt-4 text-ink-2">{now(run)}</p>}
        </ParleyDialog>
      )}
      <ParleyConfirm open={asking} onOpenChange={setAsking} title={`Take ${run?.name} out?`} description="Nothing more happens for them in this automation. What was sent stays sent." action="Take them out" onConfirm={() => run && onStop(run.id)} focusAfter={steppedOut} />
    </div>
  )
}

/** What happened to one person, line by line. */
function ParleyRunSteps({ run, times = true }: { run: FormRun; /** Leave the times out for a try, where they all are now. */ times?: boolean }) {
  return (
    <ol className="grid grid-cols-[minmax(0,1fr)]">
      {[{ stepId: "start", at: run.startedAt, kind: undefined, said: "It started for them", why: undefined, mail: undefined }, ...run.log].map((line, n, all) => (
        <li key={n} className="relative flex min-w-0 gap-3 pb-4 last:pb-0">
          {n < all.length - 1 && <span aria-hidden className="absolute start-[15px] top-8 bottom-0 w-px bg-line" />}
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-(--tint) text-(--tint-ink) [&_svg]:size-4">{line.kind ? AUTOMATION_KINDS.find((one) => one.kind === line.kind)?.icon : <UserPlusIcon play="none" />}</span>
          <div className="min-w-0 flex-1 pt-1 leading-snug">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 wrap-anywhere">
              {line.said}
              {line.mail && <ParleyTag tone={line.mail === "sent" ? "neutral" : "ok"}>{MAILS[line.mail]}</ParleyTag>}
            </p>
            {line.why && <p className="text-[13.5px] text-danger-ink">Not sent. {line.why}</p>}
            {times && <time dateTime={line.at} className="block text-[13px] text-ink-2 tabular-nums">{say(line.at)}</time>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export { ParleyRuns, ParleyRunSteps }

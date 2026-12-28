"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { automationIssues, type FormAutomation, type FormAutomationForm, type FormRun } from "@/lib/form-automation"
import type { FormContact, FormContactGroup } from "@/lib/form-contacts"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { PlayIcon } from "@/components/icons/play"
import { TrashIcon } from "@/components/icons/trash"
import { UserPlusIcon } from "@/components/icons/user-plus"
import { ParleyAutomationNumbers } from "@/components/parley/blocks/automation-numbers"
import { ParleyStartAutomation, ParleyTryAutomation } from "@/components/parley/blocks/automation-people"
import { ParleyRuns } from "@/components/parley/blocks/runs"
import { ParleyAutomationSteps, type ParleyAutomationMail } from "@/components/parley/blocks/automation-steps"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuSeparator, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleyViews } from "@/components/parley/ui/views"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

const VIEWS = [
  { value: "steps", label: "Steps" },
  { value: "people", label: "People" },
  { value: "numbers", label: "Numbers" },
] as const
type ParleyAutomationView = (typeof VIEWS)[number]["value"]

/** One automation: its steps, the people in it and its numbers. What you change is saved while you write. */
function ParleyAutomationScreen({ automation, runs, view, saving = "saved", forms, groups, people, mail, owner, backHref, personHref, onView, onNavigate, onChange, onTurn, onDelete, onTry, onStart, onStop, onRetry }: {
  automation: FormAutomation
  /** Leave it out while they load. */
  runs?: FormRun[] | "failed"
  view: ParleyAutomationView
  saving?: "saved" | "saving" | "failed"
  forms: FormAutomationForm[]
  groups: FormContactGroup[]
  people: FormContact[]
  mail: ParleyAutomationMail
  owner: string
  backHref: string
  personHref: (contactId: string) => string | undefined
  onView: (view: ParleyAutomationView) => void
  onNavigate: (href: string) => void
  onChange: (change: Partial<Pick<FormAutomation, "name" | "start" | "steps">>) => void
  onTurn: (on: boolean) => SaveAnswer
  onDelete: () => SaveAnswer
  onTry: (contactId: string) => Promise<FormRun | { error: string }>
  onStart: (contactIds: string[]) => SaveAnswer
  onStop: (runId: string) => SaveAnswer
  onRetry?: () => void
}) {
  const [open, setOpen] = React.useState<"name" | "delete" | "try" | "start">()
  const dialog = (name: typeof open) => ({ open: open === name, onOpenChange: (next: boolean) => !next && setOpen(undefined) })
  const root = React.useRef<HTMLElement>(null)
  const id = React.useId()
  useKeepFocus(root)
  const issues = automationIssues(automation, forms, groups)

  async function turn(on: boolean) {
    if (on && issues.length) {
      if (view !== "steps") onView("steps")
      return toast.error(`${issues[0].text} Then turn it on.`)
    }
    const done = await attempt(() => onTurn(on), "It was not saved. Try again.")
    if (!done.ok) toast.error(done.message)
  }

  return (
    <main ref={root} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-2.5 lg:px-5">
        <ParleyIconButton label="All automations" asChild>
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon /></a>
        </ParleyIconButton>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate text-[16px] font-medium">{automation.name}</h1>
          <p role="status" className={cn("text-[12.5px] text-ink-2", saving === "failed" && "text-danger-ink")}>{saving === "failed" ? "Not saved. It tries again with your next change." : saving === "saving" ? "Saving" : "Saved"}</p>
        </div>
        <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-ink-2">
          {automation.on ? "On" : "Off"}
          <Switch id={id} aria-label="Run this automation" checked={automation.on} onCheckedChange={(on) => void turn(on)} />
        </label>
        <ParleyButton kind="outline" onClick={() => setOpen("try")} className="max-sm:hidden">
          <PlayIcon />
          Try it
        </ParleyButton>
        <ParleyMenu>
          <ParleyMenuTrigger asChild>
            <ParleyIconButton label="More" kind="outline"><MoreIcon /></ParleyIconButton>
          </ParleyMenuTrigger>
          <ParleyMenuContent align="end">
            <ParleyMenuItem onSelect={() => setOpen("try")} className="sm:hidden">
              <PlayIcon />
              Try it
            </ParleyMenuItem>
            <ParleyMenuItem onSelect={() => setOpen("start")}>
              <UserPlusIcon />
              Start it for people
            </ParleyMenuItem>
            <ParleyMenuItem onSelect={() => setOpen("name")}>
              <PencilIcon />
              Rename
            </ParleyMenuItem>
            <ParleyMenuSeparator />
            <ParleyMenuItem onSelect={() => setOpen("delete")} className="text-danger-ink">
              <TrashIcon />
              Delete
            </ParleyMenuItem>
          </ParleyMenuContent>
        </ParleyMenu>
      </header>
      <ParleyViews options={[...VIEWS]} value={view} onValueChange={onView} />
      {/* The numbers have nothing to press, so the page itself takes the keyboard and scrolls with it. */}
      <div {...(view === "numbers" && { tabIndex: 0, role: "region", "aria-label": "Numbers" })} className="min-h-0 flex-1 overflow-y-auto focus-ring-inset">
        <div className={cn("mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-5 px-4 pt-6 pb-14 md:px-8", view === "steps" ? "max-w-[720px]" : "max-w-[1040px]")}>
          {automation.on && issues.length > 0 && <ParleyNotice tone="danger" title="It stands still">{issues.length === 1 ? "One thing is" : `${issues.length} things are`} missing. It goes on once that is there.</ParleyNotice>}
          {view === "steps" ? (
            <ParleyAutomationSteps automation={automation} forms={forms} groups={groups} mail={mail} owner={owner} person={people.find((one) => !one.quiet && one.name)} onChange={onChange} />
          ) : runs === undefined ? (
            <Spinner className="my-10 size-5 justify-self-center" label="Loading" />
          ) : runs === "failed" ? (
            <div className="grid justify-items-center gap-3 py-10">
              <p role="alert">This did not load.</p>
              {onRetry && <ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}
            </div>
          ) : view === "people" ? (
            <ParleyRuns runs={runs} steps={automation.steps} forms={forms} groups={groups} personHref={personHref} onNavigate={onNavigate} onStop={onStop} />
          ) : (
            <ParleyAutomationNumbers steps={automation.steps} runs={runs} />
          )}
        </div>
      </div>
      <ParleyTryAutomation {...dialog("try")} people={people} onTry={onTry} />
      <ParleyStartAutomation {...dialog("start")} people={people} onStart={onStart} />
      <ParleyFormDialog
        {...dialog("name")}
        title="Rename the automation"
        submit="Save"
        onSubmit={(form) => {
          const name = String(form.get("name")).trim()
          if (!name) return { error: "Write a name." }
          onChange({ name })
        }}
      >
        <ParleyField name="name" label="Name" maxLength={80} defaultValue={automation.name} />
      </ParleyFormDialog>
      <ParleyConfirm {...dialog("delete")} title={`Delete ${automation.name}?`} description="Whoever is on their way stops where they are, and its numbers are gone." action="Delete" onConfirm={onDelete} />
    </main>
  )
}

export { ParleyAutomationScreen, type ParleyAutomationView }

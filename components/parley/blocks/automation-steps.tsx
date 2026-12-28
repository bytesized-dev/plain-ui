"use client"

import * as React from "react"

import { localDay } from "@/lib/block-utils"
import { askedIn, automationIssues, automationMail, PERSON_WORDS, sayStart, sayStep, type FormAutomation, type FormAutomationCheck, type FormAutomationForm, type FormAutomationKind, type FormAutomationStep } from "@/lib/form-automation"
import type { FormContact, FormContactGroup } from "@/lib/form-contacts"
import { makeId, stateOf, type FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowDownIcon } from "@/components/icons/arrow-down"
import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { FilterIcon } from "@/components/icons/filter"
import { PlusIcon } from "@/components/icons/plus"
import { TrashIcon } from "@/components/icons/trash"
import { ZapIcon } from "@/components/icons/zap"
import { AUTOMATION_KINDS } from "@/components/parley/blocks/automation-ideas"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { aboutsAt, ParleyTests, startTest } from "@/components/parley/blocks/rules"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleySelect } from "@/components/parley/ui/select"

/** What an email looks like, and where a form is. */
type ParleyAutomationMail = { by: string; theme: FormTheme; linkOf: (formId: string) => string | undefined }

const CHECKS: { value: FormAutomationCheck; label: string }[] = [
  { value: "silent", label: "They did not answer a form" },
  { value: "answered", label: "They answered a form" },
  { value: "opened", label: "They opened the last email" },
  { value: "unopened", label: "They did not open the last email" },
  { value: "in", label: "They are in a group" },
  { value: "out", label: "They are not in a group" },
]
/** Which answer is still to pick. */
const ANY_TEST = { about: "", is: "is" as const, value: "" }
const NOBODY = { email: "", name: "", company: "" }

function newStep(kind: FormAutomationKind, owner: string): FormAutomationStep {
  const id = makeId("s")
  if (kind === "wait") return { id, kind, amount: 1, unit: "days" }
  if (kind === "mail") return { id, kind, subject: "", text: "Hi {first name},\n\n" }
  if (kind === "only") return { id, kind, is: "silent" }
  if (kind === "group") return { id, kind, on: true }
  return { id, kind, to: owner, text: "" }
}

/** What starts an automation, and its steps one under the other. A step opens where it stands. */
function ParleyAutomationSteps({ automation, forms, groups, mail, person = NOBODY, owner, onChange }: {
  automation: Pick<FormAutomation, "start" | "steps">
  forms: FormAutomationForm[]
  groups: FormContactGroup[]
  mail: ParleyAutomationMail
  /** Someone to show the emails with. */
  person?: Pick<FormContact, "email" | "name" | "company">
  /** Your address. A new step that tells you something goes there. */
  owner: string
  onChange: (change: { start?: FormAutomation["start"]; steps?: FormAutomationStep[] }) => void
}) {
  const { start, steps } = automation
  const [open, setOpen] = React.useState<string>()
  const list = React.useRef<HTMLOListElement>(null)
  const issues = automationIssues(automation, forms, groups)
  const issueOf = (about: string) => issues.find((one) => one.about === about)?.text
  const toggle = (id: string) => setOpen(open === id ? undefined : id)

  function add(at: number, kind: FormAutomationKind) {
    const step = newStep(kind, owner)
    onChange({ steps: steps.toSpliced(at, 0, step) })
    setOpen(step.id)
  }
  function move(at: number, by: number) {
    onChange({ steps: steps.toSpliced(at, 1).toSpliced(at + by, 0, steps[at]) })
  }
  function remove(at: number) {
    onChange({ steps: steps.toSpliced(at, 1) })
    /* The button that did it is gone, so the keyboard goes on from the card before it. */
    list.current?.querySelectorAll<HTMLElement>("[data-card]")[at]?.focus()
  }

  return (
    <ol ref={list} aria-label="Steps" className="mx-auto grid w-full max-w-[620px] grid-cols-[minmax(0,1fr)]">
      <li>
        <Card icon={<ZapIcon />} tint title="When" said={sayStart(start, forms, groups)} issue={issueOf("start")} open={open === "start"} onOpen={() => toggle("start")}>
          <Start start={start} forms={forms} groups={groups} onChange={(next) => onChange({ start: next })} />
        </Card>
        <Add last={!steps.length} onAdd={(kind) => add(0, kind)} />
      </li>
      {steps.map((step, n) => {
        const { label, icon } = AUTOMATION_KINDS.find((one) => one.kind === step.kind)!
        return (
          <li key={step.id}>
            <Card icon={icon} title={label} said={sayStep(step, forms, groups, true)} issue={issueOf(step.id)} open={open === step.id} onOpen={() => toggle(step.id)}>
              <Step step={step} {...{ forms, groups, mail, person }} onChange={(next) => onChange({ steps: steps.with(n, next) })} />
              <div className="flex items-center gap-1 border-t border-line pt-3">
                <ParleyIconButton label="Move up" size="sm" aria-disabled={n === 0 || undefined} className="aria-disabled:opacity-40" onClick={() => n > 0 && move(n, -1)}>
                  <ArrowUpIcon />
                </ParleyIconButton>
                <ParleyIconButton label="Move down" size="sm" aria-disabled={n === steps.length - 1 || undefined} className="aria-disabled:opacity-40" onClick={() => n < steps.length - 1 && move(n, 1)}>
                  <ArrowDownIcon />
                </ParleyIconButton>
                <ParleyButton kind="quiet" size="sm" className="ms-auto text-danger-ink" onClick={() => remove(n)}>
                  <TrashIcon />
                  Remove this step
                </ParleyButton>
              </div>
            </Card>
            <Add last={n === steps.length - 1} onAdd={(kind) => add(n + 1, kind)} />
          </li>
        )
      })}
      <li className="justify-self-center text-[13px] text-ink-2">The end</li>
    </ol>
  )
}

function Card({ icon, title, said, issue, tint = false, open, onOpen, children }: { icon: React.ReactNode; title: string; said: string; issue?: string; tint?: boolean; open: boolean; onOpen: () => void; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section aria-label={`${title}: ${said}`} className={cn("rounded-(--card-radius) border bg-surface", open ? "border-line-strong" : "border-line")}>
      <button type="button" data-card aria-expanded={open} aria-controls={open ? id : undefined} onClick={onOpen} className="flex w-full cursor-pointer items-start gap-3 rounded-(--card-radius) p-4 text-start focus-ring-inset">
        <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-[11px] [&_svg]:size-4", tint ? "bg-ink text-page" : "bg-(--tint) text-(--tint-ink)")}>{icon}</span>
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block text-[13px] text-ink-2">{title}</span>
          <span className="block font-medium wrap-anywhere">{said}</span>
          {issue && <span className="mt-0.5 block text-[13px] text-danger-ink">{issue}</span>}
        </span>
        <ChevronDownIcon aria-hidden play="none" className={cn("mt-2.5 size-4 shrink-0 text-ink-2 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div id={id} className="grid grid-cols-[minmax(0,1fr)] gap-4 px-4 pb-4">
          {children}
        </div>
      )}
    </section>
  )
}

/** The line between two steps, with a button on it that puts one in there. */
function Add({ last, onAdd }: { last: boolean; onAdd: (kind: FormAutomationKind) => void }) {
  return (
    <div className="flex flex-col items-center">
      <span aria-hidden className="h-3 w-px bg-line-strong" />
      <ParleyMenu>
        <ParleyMenuTrigger asChild>
          {last ? (
            <ParleyButton kind="outline" size="sm">
              <PlusIcon />
              Add a step
            </ParleyButton>
          ) : (
            <ParleyIconButton label="Add a step here" kind="outline" size="sm" className="size-7 rounded-full [&_svg]:size-3.5">
              <PlusIcon />
            </ParleyIconButton>
          )}
        </ParleyMenuTrigger>
        <ParleyMenuContent align="center">
          {AUTOMATION_KINDS.map((one) => (
            <ParleyMenuItem key={one.kind} onSelect={() => onAdd(one.kind)}>
              {one.icon}
              {one.label}
            </ParleyMenuItem>
          ))}
        </ParleyMenuContent>
      </ParleyMenu>
      <span aria-hidden className="h-3 w-px bg-line-strong" />
    </div>
  )
}

function Pick({ label, list, value, onChange, none }: { label: string; list: { id: string; name: string }[]; value?: string; onChange: (id: string) => void; /** The words when there is nothing to pick. */ none: string }) {
  if (!list.length) return <p className="text-ink-2">{none}</p>
  return <ParleySelect show label={label} placeholder="Pick one" options={list.map((one) => ({ value: one.id, label: one.name }))} value={list.some((one) => one.id === value) ? value : ""} onValueChange={onChange} />
}
const NO_FORMS = "You have no forms yet."
const NO_GROUPS = "You have no groups yet. Make one in Contacts."

function Start({ start, forms, groups, onChange }: { start: FormAutomation["start"]; forms: FormAutomationForm[]; groups: FormContactGroup[]; onChange: (start: FormAutomation["start"]) => void }) {
  const picked = forms.find((one) => one.id === start.formId)
  const content = picked && askedIn(picked)
  const abouts = content && start.kind === "answer" ? aboutsAt(content) : []
  return (
    <>
      <ParleySelect
        show
        label="It starts when"
        options={[
          { value: "answer", label: "Someone finishes a form" },
          { value: "stopped", label: "Someone starts a form, but does not finish it" },
          { value: "group", label: "Someone joins a group" },
        ]}
        value={start.kind}
        onValueChange={(kind) => onChange({ kind: kind as FormAutomation["start"]["kind"], ...(kind === "group" ? { groupId: start.groupId } : { formId: start.formId }) })}
      />
      {start.kind === "group" ? (
        <Pick label="Group" list={groups} value={start.groupId} none={NO_GROUPS} onChange={(groupId) => onChange({ ...start, groupId })} />
      ) : (
        <Pick label="Form" list={forms} value={start.formId} none={NO_FORMS} onChange={(formId) => formId !== start.formId && onChange({ kind: start.kind, formId, ...(start.tests?.length && { tests: [ANY_TEST], match: "all" }) })} />
      )}
      {start.kind === "stopped" && <p className="text-[13.5px] text-ink-2">It starts an hour after they stopped, if they had written an email address by then.</p>}
      {start.kind === "answer" && <p className="text-[13.5px] text-ink-2">It writes to the first email address in the answer.</p>}
      {content && abouts.length > 0 && (
        <fieldset className="grid grid-cols-[minmax(0,1fr)] justify-items-start gap-3">
          <legend className="mb-1.5 text-[13.5px] font-medium">Which answers</legend>
          {start.tests?.length ? (
            <>
              <ParleyTests content={content} abouts={abouts} tests={start.tests} match={start.match ?? "all"} onTests={(change) => onChange({ ...start, ...change })} />
              <ParleyButton kind="quiet" size="sm" onClick={() => onChange({ kind: start.kind, formId: start.formId })}>Take every answer</ParleyButton>
            </>
          ) : (
            <ParleyButton kind="outline" size="sm" onClick={() => onChange({ ...start, tests: [startTest(content, abouts[0].value)], match: "all" })}>
              <FilterIcon />
              Only some answers
            </ParleyButton>
          )}
        </fieldset>
      )}
    </>
  )
}

function Step({ step, forms, groups, mail, person, onChange }: { step: FormAutomationStep; forms: FormAutomationForm[]; groups: FormContactGroup[]; mail: ParleyAutomationMail; person: Pick<FormContact, "email" | "name" | "company">; onChange: (step: FormAutomationStep) => void }) {
  const [seen, setSeen] = React.useState(false)
  if (step.kind === "wait")
    return (
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
        <ParleyField label="How long" inputMode="numeric" value={step.amount || ""} onChange={(event) => onChange({ ...step, amount: Number(event.target.value.replace(/\D/g, "").slice(0, 4)) })} />
        <ParleySelect show label="Of what" options={[{ value: "hours", label: "Hours" }, { value: "days", label: "Days" }]} value={step.unit} onValueChange={(unit) => onChange({ ...step, unit: unit as "hours" | "days" })} />
      </div>
    )
  if (step.kind === "only") {
    const about = ["answered", "silent"].includes(step.is) ? "form" : ["in", "out"].includes(step.is) ? "group" : undefined
    return (
      <>
        <ParleySelect show label="It goes on if" options={CHECKS} value={step.is} onValueChange={(is) => onChange({ id: step.id, kind: "only", is: is as FormAutomationCheck, ref: step.ref })} />
        {about === "form" && <Pick label="Form" list={forms} value={step.ref} none={NO_FORMS} onChange={(ref) => onChange({ ...step, ref })} />}
        {about === "group" && <Pick label="Group" list={groups} value={step.ref} none={NO_GROUPS} onChange={(ref) => onChange({ ...step, ref })} />}
        <p className="text-[13.5px] text-ink-2">{about === "form" ? "It counts answers since the automation started for them. " : ""}For everyone else it ends here.</p>
      </>
    )
  }
  if (step.kind === "group")
    return (
      <>
        <ParleySelect show label="What to do" options={[{ value: "add", label: "Add them to a group" }, { value: "remove", label: "Take them out of a group" }]} value={step.on ? "add" : "remove"} onValueChange={(value) => onChange({ ...step, on: value === "add" })} />
        <Pick label="Group" list={groups} value={step.groupId} none={NO_GROUPS} onChange={(groupId) => onChange({ ...step, groupId })} />
      </>
    )
  if (step.kind === "tell")
    return (
      <>
        <ParleyField label="Send it to" inputMode="email" autoCapitalize="none" spellCheck={false} value={step.to} onChange={(event) => onChange({ ...step, to: event.target.value })} />
        <ParleyTextArea label="What it says" maxLength={1000} value={step.text} onChange={(event) => onChange({ ...step, text: event.target.value })} />
        <Words onPick={(word) => onChange({ ...step, text: join(step.text, word) })} />
      </>
    )
  /* Nobody can answer one that is not open. The one that is picked stays, so it can be seen. */
  const today = localDay()
  const open = forms.filter((one) => one.id === step.formId || stateOf(one, today) === "live")
  return (
    <>
      <ParleyField label="Subject" maxLength={150} value={step.subject} onChange={(event) => onChange({ ...step, subject: event.target.value })} />
      <div className="grid gap-2">
        <ParleyTextArea label="Text" maxLength={5000} inputClassName="min-h-32" value={step.text} onChange={(event) => onChange({ ...step, text: event.target.value })} />
        <Words onPick={(word) => onChange({ ...step, text: join(step.text, word) })} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ParleySelect
          show
          label="Button that opens a form"
          placeholder="Pick one"
          options={[{ value: "none", label: "No button" }, ...open.map((one) => ({ value: one.id, label: one.name }))]}
          value={open.some((one) => one.id === step.formId) ? step.formId : step.formId || step.button ? "" : "none"}
          onValueChange={(formId) => onChange(formId === "none" ? { ...step, formId: undefined, button: undefined } : { ...step, formId })}
        />
        {step.formId && <ParleyField label="Words on the button" maxLength={60} placeholder="Open the form" value={step.button ?? ""} onChange={(event) => onChange({ ...step, button: event.target.value })} />}
      </div>
      <ParleyButton kind="outline" size="sm" className="w-fit" aria-expanded={seen} onClick={() => setSeen(!seen)}>
        {seen ? "Hide the preview" : "See how it arrives"}
      </ParleyButton>
      {seen && <ParleyMailPreview mail={automationMail(step, person, mail)} to={person.email || "The person"} />}
    </>
  )
}

const join = (text: string, word: string) => (text && !/\s$/.test(text) ? `${text} ${word}` : text + word)

/** Words that change with the person. */
function Words({ onPick }: { onPick: (word: string) => void }) {
  return (
    <div role="group" aria-label="Goes at the end of the text" className="flex flex-wrap items-center gap-1.5">
      <span aria-hidden className="text-[13px] text-ink-2">Put in</span>
      {PERSON_WORDS.map((word) => (
        <ParleyButton key={word} kind="tint" size="sm" className="h-7 px-2.5" onClick={() => onPick(word)}>
          {word.slice(1, -1)}
        </ParleyButton>
      ))}
    </div>
  )
}

export { ParleyAutomationSteps, type ParleyAutomationMail }

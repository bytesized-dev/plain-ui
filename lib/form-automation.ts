import { localDay } from "@/lib/block-utils"
import { callName, hasAddress, type FormContact, type FormContactGroup } from "@/lib/form-contacts"
import type { FormReadyMail } from "@/lib/form-mail"
import { aboutIn, addressOf, isAddress, mailQuestions, passes, sayTests, stateOf, type FormAnswer, type FormRecord, type FormRule, type FormTest, type FormTheme } from "@/lib/form-model"

/*
 * What happens by itself after someone answers: a start, and steps one after the other. Your
 * server calls `goOn` when someone starts and again when a wait is over, and does what it answers.
 * The page that tries an automation calls the same function, without the waits.
 */

/** What an automation has to know about a form. */
export type FormAutomationForm = Pick<FormRecord, "id" | "name" | "draft" | "live" | "settings" | "answers">
/** What people see, or what they will see once it is published. */
export const askedIn = ({ live, draft }: Pick<FormRecord, "live" | "draft">) => live ?? draft

/** What starts it. */
export type FormAutomationStart = {
  /** They finished a form, they stopped halfway, or they were put in a group. */
  kind: "answer" | "stopped" | "group"
  formId?: string
  groupId?: string
  /** Only these answers start it. */
  tests?: FormTest[]
  match?: FormRule["match"]
}
export type FormAutomationCheck = "answered" | "silent" | "in" | "out" | "opened" | "unopened"
export type FormAutomationStep = { id: string } & (
  | { kind: "wait"; amount: number; unit: "hours" | "days" }
  /** An email to the person. With a form, a button under it opens that form. */
  | { kind: "mail"; subject: string; text: string; formId?: string; button?: string }
  /** It only goes on when this is so. `ref` is a form, a group or nothing. */
  | { kind: "only"; is: FormAutomationCheck; ref?: string }
  | { kind: "group"; groupId?: string; on: boolean }
  /** An email to you. */
  | { kind: "tell"; to: string; text: string }
)
export type FormAutomationKind = FormAutomationStep["kind"]
export type FormAutomation = {
  id: string
  name: string
  on: boolean
  /** When it was turned on last. What came before does not start it. */
  onAt?: string
  updatedAt: string
  start: FormAutomationStart
  steps: FormAutomationStep[]
  /** The server counts these. */
  started: number
  going: number
}

/** One thing that happened to someone on their way through. */
export type FormRunLine = {
  stepId: string
  at: string
  kind: FormAutomationKind
  said: string
  /** It did not work, and why. */
  why?: string
  /** An email that went out: what became of it. */
  mail?: "sent" | "opened" | "clicked"
}
/** One person on their way through an automation. */
export type FormRun = {
  id: string
  automationId: string
  contactId: string
  /** The answer that started it. */
  answerId?: string
  /** What the list calls them, also after they are deleted. */
  name: string
  startedAt: string
  /** On the way, at the end, stopped at a check, or taken out by hand. */
  state: "going" | "done" | "left" | "out"
  /** The step they are at. */
  next?: string
  /** When a wait is over. */
  wakesAt?: string
  log: FormRunLine[]
}

/** What the steps need to know about the world. */
export type FormAutomationWorld = {
  person: FormContact
  /** The groups the person is in may have changed on the way, so these are the ones of now. */
  groups: FormContactGroup[]
  forms: Pick<FormRecord, "id" | "name">[]
  /** Whether they finished this form since the run began. */
  hasAnswered: (formId: string) => boolean
}
/** What the server has to do after a step. */
export type FormAutomationDoing = { kind: "mail" | "tell"; stepId: string; to: string; subject: string; text: string; formId?: string } | { kind: "group"; stepId: string; groupId: string; on: boolean }

const HOUR = 3_600_000
/** Longer than this nobody remembers why the email came. */
export const MOST_DAYS = 365
const plural = (n: number, one: string) => `${n} ${n === 1 ? one.replace(/s$/, "") : one}`

/** The text with the name and the company of the person. Without a name it says something that still reads well. */
export const fillPerson = (text: string, { name, company }: Pick<FormContact, "name" | "company">) => text.replaceAll("{first name}", name.trim().split(/\s+/)[0] || "there").replaceAll("{company}", company || "your company")
export const PERSON_WORDS = ["{first name}", "{company}"]

/** An email of an automation, ready to go. `linkOf` gives the address of a form. */
export function automationMail(step: Extract<FormAutomationStep, { kind: "mail" }>, person: Pick<FormContact, "email" | "name" | "company">, { by, theme, linkOf }: { by: string; theme: FormTheme; linkOf: (formId: string) => string | undefined }): FormReadyMail {
  const link = step.formId && linkOf(step.formId)
  return {
    to: [person.email],
    subject: fillPerson(step.subject, person).replace(/\s+/g, " ").trim().slice(0, 200),
    text: fillPerson(step.text, person),
    rows: [],
    ...(link && { button: { label: step.button?.trim() || "Open the form", link } }),
    by,
    theme,
    language: "en",
  }
}

const nameIn = (list: { id: string; name: string }[], id?: string) => list.find((one) => one.id === id)?.name

/** The start in words, such as "Someone finishes Spring class". */
export function sayStart({ kind, formId, groupId, tests, match }: FormAutomationStart, forms: Pick<FormRecord, "id" | "name" | "draft" | "live">[], groups: FormContactGroup[]) {
  if (kind === "group") return `Someone joins ${nameIn(groups, groupId) ?? "a group"}`
  const form = forms.find((one) => one.id === formId)
  const said = `Someone ${kind === "answer" ? "finishes" : "stops halfway in"} ${form?.name ?? "a form"}`
  return form && tests?.length && tests.every((test) => test.about) ? `${said}, and ${sayTests(askedIn(form), tests, match ?? "all")}` : said
}

/** A step in words, such as "Wait 3 days". `short` is for a place that says "Wait" already. */
export function sayStep(step: FormAutomationStep, forms: { id: string; name: string }[], groups: FormContactGroup[], short = false) {
  if (step.kind === "wait") return `${short ? "" : "Wait "}${plural(step.amount, step.unit)}`
  if (step.kind === "mail") return `${short ? "" : "Email: "}${step.subject.trim() || (short ? "No subject yet" : "no subject yet")}`
  if (step.kind === "tell") return `Tell ${step.to.trim() || "me"}`
  if (step.kind === "group") return `${step.on ? "Add to" : "Take out of"} ${nameIn(groups, step.groupId) ?? "a group"}`
  const form = nameIn(forms, step.ref) ?? "a form"
  const group = nameIn(groups, step.ref) ?? "a group"
  return `${short ? "They" : "Only if they"} ${{ answered: `answered ${form}`, silent: `did not answer ${form}`, in: `are in ${group}`, out: `are not in ${group}`, opened: "opened the last email", unopened: "did not open the last email" }[step.is]}`
}

export type FormAutomationIssue = { /** A step, or "start". */ about: string; text: string }
/** What has to be written before it can run. While there is one, it stands still. */
export function automationIssues({ start, steps }: Pick<FormAutomation, "start" | "steps">, forms: Omit<FormAutomationForm, "name">[], groups: FormContactGroup[], today = localDay()): FormAutomationIssue[] {
  const formOf = (id?: string) => forms.find((one) => one.id === id)
  const isForm = (id?: string) => !!formOf(id)
  const isGroup = (id?: string) => groups.some((one) => one.id === id)
  const issues: FormAutomationIssue[] = []
  const say = (about: string, text: string) => issues.push({ about, text })
  if (start.kind === "group" ? !isGroup(start.groupId) : !isForm(start.formId)) say("start", start.kind === "group" ? "Pick a group." : "Pick a form.")
  else if (start.kind !== "group") {
    const form = formOf(start.formId)!
    const content = askedIn(form)
    const tests = (start.kind === "answer" && start.tests) || []
    if (!mailQuestions(content).length) say("start", "This form does not ask for an email address.")
    else if (start.kind === "stopped" && !form.settings.partial) say("start", "This form does not keep answers that are not finished.")
    else if (tests.some((test) => !test.about)) say("start", "Pick which answers.")
    else if (tests.some((test) => !aboutIn(content, test.about))) say("start", "It looks at a question that people do not get.")
    else if (tests.some((test) => !["answered", "empty"].includes(test.is) && !test.value.trim())) say("start", "Say which answer to look for.")
  }
  if (!steps.length) say("start", "Add a step.")
  steps.forEach((step, n) => {
    if (step.kind === "wait" && !(step.amount > 0 && step.amount <= (step.unit === "days" ? MOST_DAYS : MOST_DAYS * 24))) say(step.id, `Wait at least 1 and at most ${MOST_DAYS} days.`)
    if (step.kind === "mail") {
      if (!step.subject.trim()) say(step.id, "Write a subject.")
      else if (!step.text.trim()) say(step.id, "Write the email.")
      else if (step.formId ? !isForm(step.formId) : step.button?.trim()) say(step.id, step.formId ? "The form it opens is gone." : "Pick the form its button opens.")
      else if (step.formId && stateOf(formOf(step.formId)!, today) !== "live") say(step.id, "The form it opens is not open to answers.")
    }
    if (step.kind === "tell") {
      if (!isAddress(step.to.trim())) say(step.id, "Write one email address.")
      else if (!step.text.trim()) say(step.id, "Write what it says.")
    }
    if (step.kind === "group" && !isGroup(step.groupId)) say(step.id, "Pick a group.")
    if (step.kind === "only") {
      if (["answered", "silent"].includes(step.is) && !isForm(step.ref)) say(step.id, "Pick a form.")
      if (["in", "out"].includes(step.is) && !isGroup(step.ref)) say(step.id, "Pick a group.")
      if (["opened", "unopened"].includes(step.is) && !steps.slice(0, n).some((one) => one.kind === "mail")) say(step.id, "There is no email before this step.")
    }
  })
  return issues
}

/** Whether a finished answer starts it. */
export const startsWith = ({ start }: Pick<FormAutomation, "start">, answer: FormAnswer, content: FormRecord["draft"]) => start.kind === "answer" && start.formId === answer.formId && !answer.spam && (!start.tests?.length || passes(content, answer, start.tests, start.match ?? "all"))

/** People who stopped halfway more than an hour ago, left an address, and did not finish since. Each person once, with their newest answer. */
export function whoStopped(formId: string, content: FormRecord["draft"], answers: FormAnswer[], since: string, now = Date.now()) {
  const mine = answers.filter((one) => one.formId === formId && !one.spam)
  const finished = mine.filter((one) => one.finishedAt).map((one) => ({ email: addressOf(content, one.values)?.toLowerCase(), at: one.finishedAt! }))
  const seen = new Set<string>()
  return mine.sort((a, b) => b.startedAt.localeCompare(a.startedAt)).flatMap((answer) => {
    const email = addressOf(content, answer.values)?.toLowerCase()
    if (answer.finishedAt || !email || answer.startedAt < since || seen.has(email)) return []
    seen.add(email)
    if (now - Date.parse(answer.changedAt ?? answer.startedAt) < HOUR) return []
    return finished.some((one) => one.email === email && one.at > answer.startedAt) ? [] : [{ answer, email }]
  })
}

/** Puts someone at the start. */
export const startRun = (automation: Pick<FormAutomation, "id" | "steps">, person: FormContact, id: string, now = Date.now(), answerId?: string): FormRun => ({ id, automationId: automation.id, contactId: person.id, name: callName(person), startedAt: new Date(now).toISOString(), state: "going", next: automation.steps[0]?.id, log: [], ...(answerId && { answerId }) })

/**
 * Goes on with someone until the next wait, a check that says no, or the end. Answers how the run
 * is now, and what to do. Do those things once: save the run first. With `trying`
 * it does not wait, and what it answers is only to look at.
 */
export function goOn({ steps }: Pick<FormAutomation, "steps">, run: FormRun, world: FormAutomationWorld, now = Date.now(), trying = false): { run: FormRun; does: FormAutomationDoing[] } {
  const does: FormAutomationDoing[] = []
  const log = [...run.log]
  const { person, forms, groups } = world
  const at = new Date(now).toISOString()
  const inGroups = new Set(person.groups)
  const end = (state: FormRun["state"], more: Partial<FormRun> = {}) => ({ run: { ...run, state, next: undefined, wakesAt: undefined, log, ...more }, does })
  if (run.state !== "going") return { run, does }

  let n = steps.findIndex((one) => one.id === run.next)
  /* The step they were at is gone. Nobody can say what comes after it. */
  if (n < 0) return end("done")
  if (run.wakesAt && Date.parse(run.wakesAt) > now) return { run, does }
  /* Steps can be moved while someone waits. What was done for them is not done twice. */
  const isDone = new Set(run.log.map((line) => line.stepId))
  for (; n < steps.length; n++) {
    const step = steps[n]
    if (step.kind !== "only" && isDone.has(step.id)) continue
    const say = (said: string, more: Partial<FormRunLine> = {}) => log.push({ stepId: step.id, at, kind: step.kind, said, ...more })
    const said = sayStep(step, forms, groups)
    if (step.kind === "wait") {
      say(trying ? said : `Waits ${plural(step.amount, step.unit)}`)
      if (trying) continue
      return end("going", { next: step.id, wakesAt: new Date(now + step.amount * (step.unit === "days" ? 24 : 1) * HOUR).toISOString() })
    }
    if (step.kind === "mail") {
      const subject = fillPerson(step.subject, person)
      if (person.quiet) say(subject, { why: "They asked for no more emails." })
      else {
        say(subject, trying ? {} : { mail: "sent" })
        does.push({ kind: "mail", stepId: step.id, to: person.email, subject, text: fillPerson(step.text, person), formId: step.formId })
      }
    } else if (step.kind === "tell") {
      say(`Told ${step.to.trim()}`)
      does.push({ kind: "tell", stepId: step.id, to: step.to.trim(), subject: callName(person), text: fillPerson(step.text, person) })
    } else if (step.kind === "group") {
      if (!groups.some((one) => one.id === step.groupId)) say(said, { why: "This group is gone." })
      else {
        say(said)
        if (step.on) inGroups.add(step.groupId!)
        else inGroups.delete(step.groupId!)
        does.push({ kind: "group", stepId: step.id, groupId: step.groupId!, on: step.on })
      }
    } else {
      const last = log.findLast((one) => one.kind === "mail" && one.mail)
      const opened = last?.mail === "opened" || last?.mail === "clicked"
      const yes = { answered: () => world.hasAnswered(step.ref!), silent: () => !world.hasAnswered(step.ref!), in: () => inGroups.has(step.ref!), out: () => !inGroups.has(step.ref!), opened: () => opened, unopened: () => !opened }[step.is]()
      say(yes ? said : `${said}. They don't, so it ended here`)
      if (!yes) return end("left")
    }
  }
  return end("done")
}

export type FormAutomationNumbers = { started: number; going: number; done: number; left: number; mails: { stepId: string; sent: number; opened: number; clicked: number; failed: number }[] }
/** How it does: how far people came, and what became of each email. */
export function automationNumbers({ steps }: Pick<FormAutomation, "steps">, runs: FormRun[]): FormAutomationNumbers {
  const is = (state: FormRun["state"]) => runs.filter((one) => one.state === state).length
  return {
    started: runs.length,
    going: is("going"),
    done: is("done"),
    left: is("left") + is("out"),
    mails: steps.flatMap((step) => {
      if (step.kind !== "mail") return []
      const lines = runs.flatMap((run) => run.log.filter((line) => line.stepId === step.id))
      const sent = lines.filter((line) => line.mail)
      return [{ stepId: step.id, sent: sent.length, opened: sent.filter((line) => line.mail !== "sent").length, clicked: sent.filter((line) => line.mail === "clicked").length, failed: lines.length - sent.length }]
    }),
  }
}

/** Whether someone finished a form after a moment. */
export const answeredSince = (person: Pick<FormContact, "email" | "before">, form: FormRecord | undefined, answers: FormAnswer[], since: string) => !!form && answers.some((one) => one.formId === form.id && !one.spam && !!one.finishedAt && one.finishedAt > since && hasAddress(person, addressOf(form.live ?? form.draft, one.values)))

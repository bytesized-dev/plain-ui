import { describe, expect, it } from "vitest"

import { IDEAS, automationFrom } from "@/components/parley/app/automation-ideas"
import { answeredSince, automationIssues, automationMail, automationNumbers, fillPerson, goOn, startRun, startsWith, whoStopped, type FormAutomationStep } from "@/lib/form-automation"
import { emptyContact } from "@/lib/form-contacts"
import { emptyContent, makeQuestion, START_SETTINGS, START_THEME, type FormAnswer, type FormContent, type FormRecord } from "@/lib/form-model"

const HOUR = 3_600_000
const NOW = Date.parse("2026-05-01T10:00:00Z")
const kim = { ...emptyContact(), id: "kim", addedAt: "2026-04-01T10:00:00Z", email: "kim@example.com", name: "Kim Park" }
const groups = [{ id: "g", name: "Friends" }]
const forms = [{ id: "f", name: "Feedback" }]
const world = (more = {}) => ({ person: kim, groups, forms, hasAnswered: () => false, ...more })
const steps: FormAutomationStep[] = [
  { id: "1", kind: "mail", subject: "Hello {first name}", text: "Hi" },
  { id: "2", kind: "wait", amount: 2, unit: "days" },
  { id: "3", kind: "only", is: "silent", ref: "f" },
  { id: "4", kind: "group", groupId: "g", on: true },
  { id: "5", kind: "only", is: "in", ref: "g" },
  { id: "6", kind: "tell", to: "me@example.com", text: "Call {first name}" },
]
const begin = () => startRun({ id: "a", steps }, kim, "r", NOW)

describe("going through an automation", () => {
  it("sends, waits, and goes on only when the time has come", () => {
    const first = goOn({ steps }, begin(), world(), NOW)
    expect(first.does).toMatchObject([{ kind: "mail", to: "kim@example.com", subject: "Hello Kim" }])
    expect(first.run).toMatchObject({ state: "going", next: "2", wakesAt: "2026-05-03T10:00:00.000Z" })
    expect(goOn({ steps }, first.run, world(), NOW + 47 * HOUR)).toEqual({ run: first.run, does: [] })
    const second = goOn({ steps }, first.run, world(), NOW + 48 * HOUR)
    expect(second.does.map((one) => one.kind)).toEqual(["group", "tell"])
    expect(second.run).toMatchObject({ state: "done", next: undefined, wakesAt: undefined })
    expect(goOn({ steps }, second.run, world(), NOW + 99 * HOUR).does).toEqual([])
  })

  it("ends at a check that says no", () => {
    const first = goOn({ steps }, begin(), world(), NOW).run
    const { run, does } = goOn({ steps }, first, world({ hasAnswered: () => true }), NOW + 48 * HOUR)
    expect(run.state).toBe("left")
    expect(does).toEqual([])
  })

  it("looks at the last email", () => {
    const look: FormAutomationStep[] = [steps[0], { id: "w", kind: "wait", amount: 1, unit: "hours" }, { id: "o", kind: "only", is: "opened" }]
    const first = goOn({ steps: look }, begin(), world(), NOW).run
    const opened = { ...first, log: first.log.map((line) => (line.mail ? { ...line, mail: "clicked" as const } : line)) }
    expect(goOn({ steps: look }, first, world(), NOW + HOUR).run.state).toBe("left")
    expect(goOn({ steps: look }, opened, world(), NOW + HOUR).run.state).toBe("done")
  })

  it("writes to nobody who asked for quiet, and goes on", () => {
    const { run, does } = goOn({ steps }, begin(), world({ person: { ...kim, quiet: true } }), NOW)
    expect(does).toEqual([])
    expect(run.log[0].why).toBeTruthy()
    expect(run.next).toBe("2")
  })

  it("shows all of it at once in a try", () => {
    const { run } = goOn({ steps }, begin(), world(), NOW, true)
    expect(run.state).toBe("done")
    expect(run.log.map((line) => line.kind)).toEqual(["mail", "wait", "only", "group", "only", "tell"])
    expect(run.log[0].mail).toBeUndefined()
  })

  it("stops when the step they were at is gone", () => {
    const first = goOn({ steps }, begin(), world(), NOW).run
    expect(goOn({ steps: steps.toSpliced(1, 1) }, first, world(), NOW + 48 * HOUR)).toMatchObject({ run: { state: "done" }, does: [] })
  })

  it("does nothing twice when the steps were moved while they waited", () => {
    const first = goOn({ steps }, begin(), world(), NOW).run
    const { does } = goOn({ steps: [steps[1], steps[0], steps[5]] }, first, world(), NOW + 48 * HOUR)
    expect(does.map((one) => one.kind)).toEqual(["tell"])
  })

  it("counts people and emails", () => {
    const one = goOn({ steps }, begin(), world(), NOW).run
    const two = { ...one, id: "r2", state: "done" as const, log: one.log.map((line) => (line.mail ? { ...line, mail: "clicked" as const } : line)) }
    const three = goOn({ steps }, begin(), world({ person: { ...kim, quiet: true } }), NOW).run
    expect(automationNumbers({ steps }, [one, two, three])).toEqual({ started: 3, going: 2, done: 1, left: 0, mails: [{ stepId: "1", sent: 2, opened: 1, clicked: 1, failed: 1 }] })
  })
})

describe("what starts an automation", () => {
  const content: FormContent = { ...emptyContent(), questions: [{ id: "mail", kind: "email", title: "Email" }, { id: "stars", kind: "number", title: "Score" }] as FormContent["questions"] }
  const answer = (id: string, at: string, values: FormAnswer["values"], done = true) => ({ id, formId: "f", startedAt: at, ...(done && { finishedAt: at }), values, hidden: {} }) as FormAnswer

  it("takes only the answers that fit", () => {
    const start = { kind: "answer" as const, formId: "f", tests: [{ about: "stars", is: "under" as const, value: "5" }] }
    const [low, high] = [answer("1", "2026-05-01T08:00:00Z", { stars: 2 }), answer("2", "2026-05-01T08:00:00Z", { stars: 9 })]
    expect([low, high, { ...low, spam: true }, { ...low, formId: "x" }].map((one) => startsWith({ start }, one, content))).toEqual([true, false, false, false])
  })

  it("finds who stopped an hour ago and did not come back", () => {
    const early = "2026-05-01T08:00:00Z"
    const all = [
      answer("back", early, { mail: "Back@example.com" }, false), answer("done", "2026-05-01T08:30:00Z", { mail: "back@example.com" }),
      answer("gone", early, { mail: "gone@example.com" }, false), answer("now", "2026-05-01T09:30:00Z", { mail: "now@example.com" }, false),
      answer("twice", "2026-05-01T07:00:00Z", { mail: "gone@example.com" }, false), { ...answer("busy", early, { mail: "busy@example.com" }, false), changedAt: "2026-05-01T09:50:00Z" },
      answer("old", "2026-04-01T08:00:00Z", { mail: "old@example.com" }, false), answer("nobody", early, {}, false),
    ]
    expect(whoStopped("f", content, all, "2026-04-20T00:00:00Z", NOW).map((one) => one.answer.id)).toEqual(["gone"])
    const form = { id: "f", draft: content } as FormRecord
    expect(answeredSince({ email: "back@example.com" }, form, all, early)).toBe(true)
    expect(answeredSince({ email: "back@example.com" }, form, all, "2026-05-01T09:00:00Z")).toBe(false)
  })
})

describe("writing an automation", () => {
  const asks = { ...emptyContent(), questions: [makeQuestion("email", "Email")] }
  const all = [{ id: "f", draft: asks, live: asks as FormContent | undefined, settings: START_SETTINGS, answers: 0 }]
  it("says what is missing, and nothing when it is whole", () => {
    const start = { kind: "answer" as const, formId: "f" }
    expect(automationIssues({ start, steps }, all, groups)).toEqual([])
    expect(automationIssues({ start: { kind: "group", groupId: "x" }, steps: [] }, all, groups).map((one) => one.about)).toEqual(["start", "start"])
    const wrong: FormAutomationStep[] = [{ id: "o", kind: "only", is: "opened" }, { id: "w", kind: "wait", amount: 0, unit: "days" }, { id: "m", kind: "mail", subject: "x", text: "y", formId: "gone" }, { id: "t", kind: "tell", to: "nope", text: "x" }]
    expect(automationIssues({ start, steps: wrong }, all, groups).map((one) => one.about)).toEqual(["o", "w", "m", "t"])
  })
  it("says so when a form can start nothing, or can't be answered", () => {
    const of = (kind: "answer" | "stopped", form: object, one: FormAutomationStep[] = steps, tests = {}) => automationIssues({ start: { kind, formId: "f", ...tests }, steps: one }, [{ ...all[0], ...form }], groups).map(({ about }) => about)
    expect(of("answer", { live: emptyContent() })).toEqual(["start"])
    expect(of("stopped", {})).toEqual([])
    expect(of("stopped", { settings: { ...START_SETTINGS, partial: false } })).toEqual(["start"])
    const opens: FormAutomationStep[] = [{ id: "m", kind: "mail", subject: "x", text: "y", formId: "f" }]
    expect(of("answer", {}, opens)).toEqual([])
    expect(of("answer", { live: undefined }, opens)).toEqual(["m"])
    expect(of("answer", {}, [{ id: "m", kind: "mail", subject: "x", text: "y", button: "Tell us" }])).toEqual(["m"])
    expect(of("answer", {}, steps, { tests: [{ about: "", is: "is", value: "" }] })).toEqual(["start"])
    /* A question that is written, but not published. */
    const draft = { ...asks, questions: [...asks.questions, makeQuestion("number", "Stars")] }
    expect(of("answer", { draft }, steps, { tests: [{ about: draft.questions[1].id, is: "under", value: "5" }] })).toEqual(["start"])
  })
  it("starts every idea off, with ids of its own", () => {
    for (const idea of IDEAS) {
      const made = automationFrom("new", idea, "me@example.com")
      expect(made).toMatchObject({ on: false, started: 0 })
      expect(new Set(made.steps.map((one) => one.id)).size).toBe(idea.steps.length)
    }
  })
  it("fills in the person, also without a name", () => {
    expect(fillPerson("Hi {first name} of {company}", { name: "", company: "" })).toBe("Hi there of your company")
    const mail = automationMail({ id: "m", kind: "mail", subject: "Hi\n{first name}", text: "x", formId: "f" }, kim, { by: "Studio", theme: START_THEME, linkOf: () => "https://example.com/f" })
    expect(mail).toMatchObject({ to: ["kim@example.com"], subject: "Hi Kim", button: { label: "Open the form", link: "https://example.com/f" } })
  })
})

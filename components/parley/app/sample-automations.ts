import type { ParleyContacts } from "@/components/parley/app/api"
import { goOn, startRun, type FormAutomation, type FormRun } from "@/lib/form-automation"
import type { FormAnswer, FormRecord } from "@/lib/form-model"

const DAY = 86_400_000
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString()

const SAMPLES: FormAutomation[] = [
  {
    id: "after-class", name: "Ask how the class was", on: true, onAt: ago(40), updatedAt: ago(9), start: { kind: "answer", formId: "spring" }, started: 0, going: 0,
    steps: [
      { id: "w1", kind: "wait", amount: 3, unit: "days" },
      { id: "m1", kind: "mail", subject: "How was your class, {first name}?", text: "Hi {first name},\n\nYour bowl is in the kiln. While it gets hot, will you tell us how the class was? It takes a minute.", formId: "workshop", button: "Tell us" },
      { id: "w2", kind: "wait", amount: 4, unit: "days" },
      { id: "o1", kind: "only", is: "silent", ref: "workshop" },
      { id: "m2", kind: "mail", subject: "Your bowl is ready", text: "Hi {first name},\n\nYour bowl came out well. Pick it up any day after ten, and tell us then how you liked it.", formId: "workshop", button: "Tell us" },
      { id: "g1", kind: "group", groupId: "regulars", on: true },
    ],
  },
  {
    id: "nearly", name: "Bring back shops that stopped", on: true, onAt: ago(60), updatedAt: ago(21), start: { kind: "stopped", formId: "shops" }, started: 0, going: 0,
    steps: [
      { id: "w1", kind: "wait", amount: 1, unit: "days" },
      { id: "m1", kind: "mail", subject: "You were nearly there", text: "Hi {first name},\n\nYou started to write to us about {company}. If something was not clear, write back and we will help.", formId: "shops", button: "Go on" },
    ],
  },
  {
    id: "hello-shops", name: "Welcome new shops", on: false, updatedAt: ago(2), start: { kind: "group", groupId: "shops" }, started: 0, going: 0,
    steps: [{ id: "m1", kind: "mail", subject: "Welcome, {first name}", text: "Hi {first name},\n\nGood to have {company} with us. The price list comes tomorrow." }, { id: "t1", kind: "tell", to: "jo@example.com", text: "Send {company} the price list." }],
  },
]

/** The automations of the sample account, and everyone who went through one. Each person goes through the real steps, on the days they would have. */
export function sampleAutomations(forms: FormRecord[], answers: FormAnswer[], { contacts, groups }: ParleyContacts): { automations: FormAutomation[]; runs: FormRun[] } {
  if (!answers.length) return { automations: [], runs: [] }
  const spring = answers.filter((one) => one.formId === "spring" && one.finishedAt && !one.spam && one.finishedAt > ago(40))
  const people = spring.map((answer, n) => ({ answer, person: contacts[(n * 7 + 3) % contacts.length], n }))
  const runs = people.map(({ answer, person, n }): FormRun => {
    let run = startRun(SAMPLES[0], person, `run-${n}`, Date.parse(answer.finishedAt!), answer.id)
    let now = Date.parse(run.startedAt)
    while (run.state === "going" && now <= Date.now()) {
      run = goOn(SAMPLES[0], run, { person, groups, forms, hasAnswered: () => n % 5 < 2 }, now).run
      run = { ...run, log: run.log.map((line) => (line.mail === "sent" ? { ...line, mail: n % 5 < (line.stepId === "m2" ? 3 : 2) ? "clicked" : n % 5 < 4 ? "opened" : "sent" } : line)) }
      now = run.wakesAt ? Date.parse(run.wakesAt) : now
    }
    return run
  })
  const count = (id: string) => ({ started: runs.filter((one) => one.automationId === id).length, going: runs.filter((one) => one.automationId === id && one.state === "going").length })
  return { automations: SAMPLES.map((one) => ({ ...one, ...count(one.id) })), runs: runs.sort((a, b) => b.startedAt.localeCompare(a.startedAt)) }
}

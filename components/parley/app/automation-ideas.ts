import { makeId } from "@/lib/form-model"
import type { FormAutomation, FormAutomationStep } from "@/lib/form-automation"

type Draft = FormAutomationStep extends infer Step ? (Step extends { id: string } ? Omit<Step, "id"> : never) : never
export type AutomationIdea = { id: string; name: string; about: string; start: FormAutomation["start"]; steps: Draft[] }

/* Automations to start from. The forms and the groups are yours, so each one says what is still to pick. */
export const IDEAS: AutomationIdea[] = [
  {
    id: "how-was-it", name: "Ask how it went", about: "Three days after they sign up, ask what they thought.",
    start: { kind: "answer" },
    steps: [{ kind: "wait", amount: 3, unit: "days" }, { kind: "mail", subject: "How was it, {first name}?", text: "Hi {first name},\n\nThank you for coming. Will you tell us how it was? It takes a minute.", button: "Tell us" }],
  },
  {
    id: "come-back", name: "Bring back who stopped", about: "A friendly note to people who did not finish.",
    start: { kind: "stopped" },
    steps: [{ kind: "wait", amount: 1, unit: "days" }, { kind: "mail", subject: "You were nearly there", text: "Hi {first name},\n\nYou started, but did not finish. If something was not clear, write back and we will help.", button: "Go on" }],
  },
  {
    id: "remind", name: "Remind who is quiet", about: "Ask once more, but only people who did not answer.",
    start: { kind: "group" },
    steps: [
      { kind: "mail", subject: "A question for you, {first name}", text: "Hi {first name},\n\nWe would love to hear from you.", button: "Answer" },
      { kind: "wait", amount: 4, unit: "days" }, { kind: "only", is: "silent" },
      { kind: "mail", subject: "Still time to answer", text: "Hi {first name},\n\nThis is the last time we ask. Your answer helps us a lot.", button: "Answer" },
    ],
  },
  {
    id: "welcome", name: "Welcome new people", about: "Two emails for everyone who joins a group.",
    start: { kind: "group" },
    steps: [{ kind: "mail", subject: "Welcome, {first name}", text: "Hi {first name},\n\nGood to have you here. Write back any time, a person reads it." }, { kind: "wait", amount: 2, unit: "days" }, { kind: "mail", subject: "One thing most people ask", text: "Hi {first name},\n\nHere is what most people want to know in their first week." }],
  },
  {
    id: "tell-me", name: "Tell me about a bad score", about: "An email to you when someone was not happy.",
    start: { kind: "answer", tests: [{ about: "", is: "is", value: "" }] },
    steps: [{ kind: "tell", to: "", text: "{first name} was not happy. Write to them today." }],
  },
  {
    id: "sort", name: "Sort people into a group", about: "Whoever gives one answer goes into a group.",
    start: { kind: "answer", tests: [{ about: "", is: "is", value: "" }] },
    steps: [{ kind: "group", on: true }],
  },
]

/** A new automation from an idea, or an empty one. It starts off. */
export const automationFrom = (id: string, idea: AutomationIdea | undefined, owner: string): FormAutomation => ({
  id, name: idea?.name ?? "New automation", on: false, updatedAt: new Date().toISOString(), start: idea ? structuredClone(idea.start) : { kind: "answer" }, started: 0, going: 0,
  steps: (idea?.steps ?? []).map((step) => ({ ...structuredClone(step), id: makeId("s"), ...(step.kind === "tell" && { to: owner }) }) as FormAutomationStep),
})

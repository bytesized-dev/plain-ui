import type { FormRecord } from "@/lib/form-model"
import type { FormComment, FormVersion } from "@/lib/form-review"

/* What the team of the pottery studio said about a form, and what went out before. */
const HOUR = 3_600_000
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString()
const MINA = { id: "mina", name: "Mina Okafor" }
const THEO = { id: "theo", name: "Theo Lindqvist" }
const JO = { id: "jo", name: "Jo Reyes" }

export function sampleComments(forms: FormRecord[]): FormComment[] {
  if (!forms.some((form) => form.id === "spring")) return []
  return [
    { id: "note-1", formId: "spring", about: "who", by: THEO, at: ago(5), text: "Do we need the phone number? We never call anyone.", replies: [{ id: "note-2", by: MINA, at: ago(4), text: "Only when a class is off on the same day. Can it be optional?" }] },
    { id: "note-3", formId: "spring", about: "class", by: MINA, at: ago(27), text: "Thursday is full from May. Should we take it out, or say so in the text?", replies: [] },
    { id: "note-4", formId: "spring", about: "welcome", by: JO, at: ago(190), text: "Shorter, please. People read this on the bus.", replies: [{ id: "note-5", by: THEO, at: ago(180), text: "Two lines now." }], done: true },
  ]
}

/** Every form that is out has one version. The class sign-up went out three times. */
export function sampleVersions(forms: FormRecord[]): FormVersion[] {
  return forms.flatMap((form): FormVersion[] => {
    if (!form.live || !form.publishedAt) return []
    const now: FormVersion = { id: `${form.id}-v3`, formId: form.id, at: form.publishedAt, by: JO.name, content: form.live }
    if (form.id !== "spring") return [now]
    const second = { ...form.live, translations: undefined, questions: form.live.questions.map((one) => (one.id === "class" ? { ...one, title: "Which day is best for you?", options: one.options?.slice(0, 3) } : one)) }
    const first = { ...second, welcome: { title: "Sign up for a class", text: "We have twelve places in each class. Fill in this form, and we will write back to you on the same day.", button: "Start" }, questions: second.questions.filter((one) => one.id !== "needs") }
    return [now, { id: "spring-v2", formId: form.id, at: ago(16 * 24), by: MINA.name, content: second, note: "Before Thursdays" }, { id: "spring-v1", formId: form.id, at: ago(41 * 24), by: JO.name, content: first }]
  })
}

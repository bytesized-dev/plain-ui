import type { FormDoing, FormDoingKind } from "@/lib/form-team"
import type { FormRecord } from "@/lib/form-model"

type Line = [days: number, who: "jo" | "mina" | "theo", kind: FormDoingKind, about?: string, form?: string]
const NAMES = { jo: "Jo Reyes", mina: "Mina Okafor", theo: "Theo Lindqvist" }

const LINES: Line[] = [
  [0.1, "jo", "signed-in", "This browser"],
  [0.4, "mina", "form-published", undefined, "spring"],
  [0.9, "theo", "answers-deleted", undefined, "workshop"],
  [1.2, "jo", "person-invited", "sam@example.com"],
  [2.1, "jo", "signed-in", "Safari on an iPhone"],
  [2.6, "mina", "report-shared", undefined, "workshop"],
  [3.3, "theo", "form-made", undefined, "rules"],
  [5.5, "mina", "space-access", "Shop"],
  [6.2, "jo", "person-role", "Mina Okafor"],
  [9.4, "theo", "form-published", undefined, "shops"],
  [12.7, "jo", "plan-paid", "Team"],
  [16.1, "mina", "form-binned", "Winter market"],
  [21.8, "theo", "form-published", undefined, "quiz"],
  [24.3, "mina", "form-made", undefined, "party"],
  [33, "theo", "person-joined"],
  [33.2, "jo", "person-invited", "theo@example.com"],
  [41.5, "jo", "card-changed"],
  [64, "jo", "key-made", "Website"],
  [70, "mina", "space-made", "Shop"],
]

/** What the team did before today. */
export const sampleDoings = (forms: FormRecord[]): FormDoing[] =>
  LINES.flatMap(([days, who, kind, about, formId], n) => {
    const form = forms.find((one) => one.id === formId)
    if (formId && !form) return []
    return [{ id: `doing-${n}`, at: new Date(Date.now() - days * 86_400_000).toISOString(), who, name: NAMES[who], kind, about: form?.name ?? about, ...(form && { formId }) }]
  })

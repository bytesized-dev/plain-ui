import { personIn } from "@/lib/form-contacts"
import { fits, isEmpty, isSilent, nameIn, perDay, sayValue, stateOf, type FormAnswer, type FormContent, type FormKind, type FormRecord } from "@/lib/form-model"

/* What the pages over all forms show: how things went, the newest answers, what needs a look, and a search through everything. */

/** Finished answers over all forms, against the same number of days before. */
export type FormPulse = {
  /** The oldest day first, as yyyy-mm-dd. */
  days: { date: string; count: number }[]
  now: { started: number; finished: number }
  before: { started: number; finished: number }
  /** The forms with an answer in either time, the busiest first. */
  forms: { id: string; now: number; before: number }[]
}

const dateOf = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-")

/** Counts it from the answers. Do this on your server, so a long list never travels. */
export function pulseOf(answers: FormAnswer[], days: number, now = new Date()): FormPulse {
  const real = answers.filter((one) => !one.spam)
  const from = (back: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - back + 1).toISOString()
  const [start, earlier] = [from(days), from(days * 2)]
  const inTime = (at: string | undefined, first: string, last?: string) => !!at && at >= first && (!last || at < last)
  const count = (first: string, last?: string) => ({ started: real.filter((one) => inTime(one.startedAt, first, last)).length, finished: real.filter((one) => inTime(one.finishedAt, first, last)).length })
  const forms = new Map<string, { now: number; before: number }>()
  for (const one of real) {
    const part = inTime(one.finishedAt, start) ? "now" : inTime(one.finishedAt, earlier, start) ? "before" : undefined
    if (!part) continue
    const form = forms.get(one.formId) ?? { now: 0, before: 0 }
    form[part]++
    forms.set(one.formId, form)
  }
  return {
    days: perDay(real, days, now).map(({ date, count: n }) => ({ date: dateOf(date), count: n })),
    now: count(start),
    before: count(earlier, start),
    forms: [...forms].map(([id, form]) => ({ id, ...form })).sort((a, b) => b.now - a.now || b.before - a.before),
  }
}

/** The change against the time before, in words. */
export function sayChange(now: number, before: number) {
  if (now === before) return "As many as before"
  if (!before) return "None before"
  /* A percent that is over a few hundred says little. */
  if (now >= before * 3) return `${Math.round(now / before)} times as many as before`
  const part = Math.round((Math.abs(now - before) / before) * 100)
  return `${part}% ${now > before ? "more" : "fewer"} than before`
}

/** These say who someone is, so they are not what an answer is about. */
const WHO: FormKind[] = ["contact", "email", "phone", "address", "signature", "consent", "tick"]

/** One answer in two lines: who it is from, and the first thing they said about the matter. */
export function glimpseOf(content: FormContent, answer: Pick<FormAnswer, "values">): { who: string; question?: string; said: string } {
  const person = personIn(content, answer.values)
  const said = content.questions.filter((one) => !isSilent(one.kind) && !WHO.includes(one.kind) && fits(one, answer.values[one.id]) && !isEmpty(answer.values[one.id]))
  /* Their own words say more than a number. */
  const best = said.find((one) => one.kind === "long") ?? said.find((one) => one.kind === "text") ?? said[0]
  /* Someone can leave a name and no address, which makes no contact. */
  const named = content.questions.flatMap(({ id, kind }) => {
    const value = answer.values[id]
    return kind === "contact" && value && typeof value === "object" && !Array.isArray(value) ? [[value.first, value.last].filter(Boolean).join(" ").trim()] : []
  }).find(Boolean)
  return { who: person?.name || person?.email || named || "", ...(best && { question: nameIn(best.title, content) }), said: best ? sayValue(best, answer.values[best.id]) : "" }
}

export type FormLatestFilter = { formId?: string; show?: "all" | "starred" | "stopped"; text?: string }

/** The answers of all forms, the newest first, narrowed down. The words are looked for in all that someone said. */
export function latestOf(answers: FormAnswer[], forms: Pick<FormRecord, "id" | "live" | "draft">[], { formId, show = "all", text = "" }: FormLatestFilter = {}): FormAnswer[] {
  const contents = new Map(forms.map((one) => [one.id, one.live ?? one.draft]))
  const words = wordsIn(text)
  return answers
    .filter((one) => {
      const content = contents.get(one.formId)
      if (!content || one.spam || (formId && one.formId !== formId)) return false
      if (show === "stopped" ? one.finishedAt : !one.finishedAt && show === "all" && !words.length) return false
      if (show === "starred" && !one.starred) return false
      if (!words.length) return true
      const all = [...content.questions.map((question) => (fits(question, one.values[question.id]) ? sayValue(question, one.values[question.id]) : "")), ...(one.tags ?? [])].join(" ").toLowerCase()
      return words.every((word) => all.includes(word))
    })
    .sort((a, b) => (b.finishedAt ?? b.startedAt).localeCompare(a.finishedAt ?? a.startedAt))
}

/* ---- What needs a look ---- */

export type FormNotice = { id: string; formId: string; kind: "failed" | "full" | "ending" | "changed"; title: string; text: string }

const DAY = 86_400_000

/** What someone who runs these forms should know today, the most pressing first. `today` is yyyy-mm-dd. */
export function noticesIn(forms: FormRecord[], today: string): FormNotice[] {
  const all = forms.flatMap((form): FormNotice[] => {
    const notice = (kind: FormNotice["kind"], title: string, text: string): FormNotice => ({ id: `${form.id}-${kind}`, formId: form.id, kind, title, text })
    const { limit, closesAt } = form.settings
    const isOpen = stateOf(form, today) === "live"
    const left = closesAt ? Math.round((Date.parse(closesAt) - Date.parse(today)) / DAY) : undefined
    return [
      ...(form.connections.some((one) => one.on && one.log[0]?.ok === false) ? [notice("failed", "An answer did not get through", `A connection of ${form.name} said no. Look at it and send it again.`)] : []),
      ...(isOpen && limit && form.answers >= limit * 0.75 ? [notice("full", limit - form.answers === 1 ? "One place left" : `${limit - form.answers} places left`, `${form.name} closes after ${limit} answers.`)] : []),
      ...(isOpen && left !== undefined && left <= 3 ? [notice("ending", left === 0 ? "Last day" : left === 1 ? "Closes tomorrow" : `Closes in ${left} days`, `${form.name} takes no answers after that.`)] : []),
      ...(form.live && JSON.stringify(form.live) !== JSON.stringify(form.draft) ? [notice("changed", "Changes that nobody sees yet", `${form.name} was changed after it went out. Publish it, or undo it.`)] : []),
    ]
  })
  const order = ["failed", "ending", "full", "changed"]
  return all.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
}

/* ---- The bin ---- */

/** How long a form stays in the bin, in days. */
export const BIN_DAYS = 30
/** How many days are left before it is gone for good. */
export const daysLeft = (deletedAt: string, now = Date.now()) => Math.max(0, Math.ceil(BIN_DAYS - (now - Date.parse(deletedAt)) / DAY))

/* ---- Search ---- */

export type FormFound = { id: string; /** Such as "Forms" or "People". */ group: string; title: string; detail?: string; href: string; /** Also found by these, and not shown. */ words?: string }

const wordsIn = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean)

/** What fits every word, the best first: a title that starts with it, then a word in the title, then anything else. */
export function findIn(all: FormFound[], text: string, most = Infinity): FormFound[] {
  const words = wordsIn(text)
  if (!words.length) return []
  const score = (one: FormFound) => {
    const title = one.title.toLowerCase()
    const rest = `${one.detail ?? ""} ${one.words ?? ""}`.toLowerCase()
    let sum = 0
    for (const word of words) {
      if (title.startsWith(word)) sum += 4
      else if (title.split(/[^\p{L}\p{N}]+/u).some((part) => part.startsWith(word))) sum += 3
      else if (title.includes(word)) sum += 2
      else if (rest.includes(word)) sum += 1
      else return 0
    }
    return sum
  }
  return all.map((one) => ({ one, points: score(one) })).filter(({ points }) => points > 0).sort((a, b) => b.points - a.points).slice(0, most).map(({ one }) => one)
}

/** Cuts a text to one line around the first word that was looked for. */
export function around(text: string, find: string, length = 90) {
  const line = text.replace(/\s+/g, " ").trim()
  if (line.length <= length) return line
  const at = Math.max(0, ...wordsIn(find).map((word) => line.toLowerCase().indexOf(word)))
  const start = at < length * 0.6 ? 0 : line.lastIndexOf(" ", Math.max(0, at - length * 0.3)) + 1
  return `${start ? "…" : ""}${line.slice(start, start + length).trimEnd()}${start + length < line.length ? "…" : ""}`
}

import { filterAnswers, fits, HIDDEN, isEmpty, isNumeric, isRight, isSilent, nameIn, NONE, OTHER, perDay, sayValue, summarize, usualTime, wayThrough, type FormAnswer, type FormColumns, type FormContent, type FormKind, type FormQuestion, type FormReport, type FormSummary } from "@/lib/form-model"

/*
 * What can be worked out about many answers at once: the columns of a table and
 * a file, a report for others, two groups side by side, and how an answer
 * changes over time. No React in here, so your server can make a report too.
 */

/* ---- Columns ---- */

export type FormColumn = { id: string; title: string; /** The question, when it is one. */ question?: FormQuestion; on: boolean }

/** Columns that are there and don't show until someone turns them on. */
const EXTRA = [{ id: "points", title: "Points" }, { id: "took", title: "Seconds it took" }, { id: "device", title: "Device" }]
const VARIABLE = "variable:"

/** Every column in the order someone gave them. A question that is new since then comes after the ones they know. */
export function columnsOf(content: FormContent, saved?: FormColumns): FormColumn[] {
  const all = [
    ...content.questions.filter((question) => !isSilent(question.kind)).map((question) => ({ id: question.id, title: nameIn(question.title, content) || "A question with no words", question, on: true })),
    ...content.hidden.map((name) => ({ id: HIDDEN + name, title: name, on: true })),
    ...(content.variables ?? []).map((one) => ({ id: VARIABLE + one.id, title: one.name, on: true })),
    { id: "tags", title: "Tags", on: true },
    ...EXTRA.map((one) => ({ ...one, on: false })),
  ]
  if (!saved) return all
  const place = (id: string) => (saved.order.includes(id) ? saved.order.indexOf(id) : saved.order.length)
  return all.map((one) => (saved.order.includes(one.id) || saved.hide.includes(one.id) ? { ...one, on: !saved.hide.includes(one.id) } : one)).toSorted((a, b) => place(a.id) - place(b.id))
}

const took = (answer: FormAnswer) => (answer.finishedAt ? Math.round((Date.parse(answer.finishedAt) - Date.parse(answer.startedAt)) / 1000) : undefined)

/** What stands in one column of one answer. `plain` leaves the unit off a number, so a spreadsheet can add it up. */
export function cellOf(column: Pick<FormColumn, "id" | "question">, answer: FormAnswer, plain = false): string {
  if (plain && column.question && isNumeric(column.question.kind)) return String(answer.values[column.id] ?? "")
  if (column.question) return sayValue(column.question, answer.values[column.id])
  if (column.id.startsWith(HIDDEN)) return answer.hidden[column.id.slice(HIDDEN.length)] ?? ""
  if (column.id.startsWith(VARIABLE)) return String(answer.variables?.[column.id.slice(VARIABLE.length)] ?? "")
  if (column.id === "tags") return (answer.tags ?? []).join(", ")
  if (column.id === "points") return String(answer.score)
  if (column.id === "took") return String(took(answer) ?? "")
  return column.id === "device" ? answer.device : ""
}

/* ---- Files ---- */

/** The answers as a CSV file. A cell that a spreadsheet would run as a formula gets a mark in front. */
export function toCsv(content: FormContent, answers: FormAnswer[], { columns = columnsOf(content).map((one) => ({ ...one, on: true })), between = "," }: { /** All of them, when left out. */ columns?: FormColumn[]; /** Spreadsheets in much of Europe want a semicolon. */ between?: "," | ";" } = {}) {
  const cell = (text: string) => {
    const safe = /^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d\s().-]+$/.test(text) ? `'${text}` : text
    return /[",;\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
  }
  const shown = columns.filter((one) => one.on)
  const head = ["Started", "Finished", ...shown.map((one) => one.title)]
  const lines = answers.map((answer) => [answer.startedAt, answer.finishedAt ?? "", ...shown.map((one) => cellOf(one, answer, true))])
  return [head, ...lines].map((line) => line.map(cell).join(between)).join("\r\n")
}

/** The answers for a program: one object each, with the titles of the columns as names. */
export function toJson(content: FormContent, answers: FormAnswer[], columns = columnsOf(content).map((one) => ({ ...one, on: true }))) {
  const shown = columns.filter((one) => one.on)
  return JSON.stringify(answers.map((answer) => ({ id: answer.id, started: answer.startedAt, finished: answer.finishedAt ?? null, answers: shown.map((one) => ({ id: one.id, title: one.title, answer: cellOf(one, answer, true) })) })), null, 2)
}

/* ---- A report ---- */

export type FormNumbers = { /** How often it was opened. */ views?: number; started: number; finished: number; /** How long most people took. */ seconds?: number; /** Finished ones, the oldest day first. */ days: { /** A calendar day such as 2026-05-13, so it reads the same in every time zone. */ date: string; count: number }[] }

export function numbersOf(answers: FormAnswer[], days: number): FormNumbers {
  const finished = answers.filter((answer) => answer.finishedAt)
  return { started: answers.length, finished: finished.length, seconds: usualTime(finished), days: perDay(answers, days).map(({ date, count }) => ({ date: [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-"), count })) }
}

/** The kinds that say who someone is. A report never has them, whatever its settings say. */
const PRIVATE: FormKind[] = ["contact", "email", "phone", "address", "file", "voice", "video", "signature", "payment", "booking"]
/** The questions a report can show. */
export const reportable = (content: FormContent) => content.questions.filter((question) => !isSilent(question.kind) && !PRIVATE.includes(question.kind))
/** What they wrote is in it in their own words. */
export const isWritten = (question: FormQuestion) => ["text", "long", "link", "date", "number"].includes(question.kind)

export type FormReportPage = { title: string; text: string; /** When these sums were made. */ at: string; people: number; numbers?: FormNumbers; results: { id: string; kind: FormKind; title: string; summary: FormSummary }[] }

/**
 * What a report shows. Make it on your server and send only this: it has no
 * names, no ids of answers and nothing the settings leave out.
 */
export function reportOf(content: FormContent, answers: FormAnswer[], report: FormReport, now = Date.now()): FormReportPage {
  const real = filterAnswers(content, answers.filter((answer) => !answer.spam), { days: report.days }, now)
  const shown = reportable(content).filter((question) => !report.hide.includes(question.id) && (report.texts || !isWritten(question) || question.kind === "number"))
  return {
    title: report.title,
    text: report.text,
    at: new Date(now).toISOString(),
    people: real.length,
    ...(report.numbers && { numbers: numbersOf(real, report.days ?? 30) }),
    results: shown.map((question) => {
      const { texts, ...summary } = summarize(question, real)
      return { id: question.id, kind: question.kind, title: nameIn(question.title, content), summary: { ...summary, ...(texts && report.texts && { texts: texts.map(({ text }, n) => ({ id: String(n), text, at: "" })) }) } }
    }),
  }
}

/* ---- Groups side by side ---- */

export type FormGroup = { id: string; label: string; answers: FormAnswer[] }
const MOST = 5

/** What answers can be split by: a question with choices, a value from the link, or the device. */
export function splitsOf(content: FormContent) {
  return [
    ...content.questions.filter((question) => ["choice", "dropdown", "picture", "yesno"].includes(question.kind)).map((question) => ({ id: question.id, title: nameIn(question.title, content) })),
    ...content.hidden.map((name) => ({ id: HIDDEN + name, title: name })),
    { id: "device", title: "Device" },
  ]
}

/** The answers in groups, the largest first. Someone who picked two choices is in both. */
export function splitBy(content: FormContent, answers: FormAnswer[], by: string): FormGroup[] {
  const groups = new Map<string, FormGroup>()
  const put = (id: string, label: string, answer: FormAnswer) => {
    const group = groups.get(id) ?? { id, label, answers: [] }
    group.answers.push(answer)
    groups.set(id, group)
  }
  const question = content.questions.find((one) => one.id === by)
  for (const answer of answers) {
    if (question) {
      const value = answer.values[by]
      if (!fits(question, value) || isEmpty(value)) continue
      if (typeof value === "boolean") put(String(value), value ? "Yes" : "No", answer)
      else for (const id of value as string[]) if (id.startsWith(OTHER)) put(OTHER, "Something else", answer); else if (id === NONE) put(id, "None of these", answer); else put(id, question.options?.find((one) => one.id === id)?.label ?? "A choice that is gone", answer)
    } else {
      const text = cellOf({ id: by }, answer)
      if (text) put(text, by === "device" ? text[0].toUpperCase() + text.slice(1) : text, answer)
    }
  }
  return [...groups.values()].sort((a, b) => b.answers.length - a.answers.length).slice(0, MOST)
}

export type FormComparison = { question: FormQuestion; title: string; /** An average for each group, or a share for each choice in each group. */ average?: (number | undefined)[]; lines?: { id: string; label: string; shares: (number | undefined)[] }[]; answered: number[] }

/** Each question with what every group said, so the columns can be read side by side. */
export function compare(content: FormContent, groups: FormGroup[], by = ""): FormComparison[] {
  return content.questions
    .filter((question) => question.id !== by && ["choice", "dropdown", "picture", "yesno", "consent", "rating", "scale", "number", "slider"].includes(question.kind))
    .map((question) => {
      const all = groups.map((group) => summarize(question, group.answers))
      const answered = all.map((one) => one.answered)
      const title = nameIn(question.title, content)
      if (isNumeric(question.kind)) return { question, title, answered, average: all.map((one) => (one.answered ? one.average : undefined)) }
      return { question, title, answered, lines: (all[0]?.bars ?? []).map((bar, n) => ({ id: bar.id, label: bar.label, shares: all.map((one) => (one.answered ? one.bars![n].share : undefined)) })) }
    })
}

/* ---- Over time ---- */

export type FormStep = "week" | "month"
export type FormTrend = { /** The first day of each step. */ from: Date[]; lines: { id: string; label: string; /** Null where nobody answered. */ values: (number | null)[] }[]; unit: "average" | "share" }

/** The questions whose answers can go up or down. */
export const trendable = (content: FormContent) => content.questions.filter((question) => ["choice", "dropdown", "picture", "yesno", "rating", "scale", "number", "slider"].includes(question.kind))

/** What people said to one question, step by step, up to the step that is going on. */
export function overTime(question: FormQuestion, answers: FormAnswer[], step: FormStep, steps: number, now = new Date()): FormTrend {
  const start = step === "month" ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
  const from = Array.from({ length: steps }, (_, n) => (step === "month" ? new Date(start.getFullYear(), start.getMonth() - (steps - 1 - n), 1) : new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7 * (steps - 1 - n))))
  const parts = from.map((day, n) => {
    const to = from[n + 1]?.getTime() ?? Infinity
    return summarize(question, answers.filter((answer) => Date.parse(answer.startedAt) >= day.getTime() && Date.parse(answer.startedAt) < to))
  })
  if (isNumeric(question.kind)) return { from, unit: "average", lines: [{ id: question.id, label: "Average", values: parts.map((one) => (one.answered ? (one.average ?? null) : null)) }] }
  return { from, unit: "share", lines: (parts[0].bars ?? []).map((bar, n) => ({ id: bar.id, label: bar.label, values: parts.map((one) => (one.answered ? one.bars![n].share : null)) })) }
}

/* ---- Topics ---- */

/** Things that several people wrote about. `ids` are the answers. */
export type FormTopic = { id: string; name: string; mood: "good" | "mixed" | "bad"; ids: string[] }

/** The questions that people answer in their own words. */
export const writtenIn = (content: FormContent) => content.questions.filter((question) => question.kind === "text" || question.kind === "long")

/* ---- Quizzes ---- */

export type FormQuizResult = {
  finished: number
  /** Of the finished ones. */
  average: number
  /** The most that anyone can get. */
  most: number
  /** How many got each number of points, from the lowest to the highest. */
  spread: { score: number; count: number }[]
  endings: { id: string; title: string; count: number }[]
  /** How many had each question right, the hardest first, with what was picked instead most often. */
  questions: { question: FormQuestion; answered: number; right: number; instead?: { label: string; count: number } }[]
}

/** How a quiz went. Only finished answers count. */
export function quizOf(content: FormContent, answers: FormAnswer[]): FormQuizResult {
  const done = answers.filter((one) => one.finishedAt)
  /* Counted again, so an answer from before a change is measured by the same rules as the rest. */
  const scores = done.map((one) => wayThrough(content, one.values, one.hidden).score)
  const best = (question: FormQuestion) => {
    const points = (question.options ?? []).map((one) => one.points ?? 0)
    return question.many ? points.reduce((sum, one) => sum + Math.max(0, one), 0) : Math.max(0, ...points)
  }
  const marked = content.questions.filter((one) => isRight(one, "") !== undefined)
  const most = content.quiz?.by === "right" ? marked.length : content.questions.reduce((sum, one) => sum + best(one), 0)
  const high = Math.max(most, ...scores)
  const low = Math.min(0, ...scores)
  /* No more than 12 bars, so points up to 100 still fit. */
  const wide = Math.ceil((high - low + 1) / 12)
  return {
    finished: done.length,
    average: done.length ? scores.reduce((sum, one) => sum + one, 0) / done.length : 0,
    most,
    spread: Array.from({ length: Math.ceil((high - low + 1) / wide) }, (_, n) => ({ score: low + n * wide, count: scores.filter((one) => one >= low + n * wide && one < low + (n + 1) * wide).length })),
    endings: content.endings.map((one) => ({ id: one.id, title: nameIn(one.title, content), count: done.filter((answer) => answer.endingId === one.id).length })).toSorted((a, b) => b.count - a.count),
    questions: marked
      .map((question) => {
        const said = done.filter((one) => fits(question, one.values[question.id]) && !isEmpty(one.values[question.id]))
        const wrong = new Map<string, number>()
        for (const one of said) if (!isRight(question, one.values[question.id])) wrong.set(sayValue(question, one.values[question.id]), (wrong.get(sayValue(question, one.values[question.id])) ?? 0) + 1)
        const [label, count] = [...wrong].sort((a, b) => b[1] - a[1])[0] ?? []
        return { question, answered: said.length, right: said.length - [...wrong.values()].reduce((sum, one) => sum + one, 0), ...(label && { instead: { label, count: count! } }) }
      })
      .toSorted((a, b) => a.right / (a.answered || 1) - b.right / (b.answered || 1)),
  }
}

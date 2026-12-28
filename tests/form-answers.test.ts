import { describe, expect, it } from "vitest"

import { cellOf, columnsOf, compare, overTime, quizOf, reportOf, splitBy, toCsv, toJson } from "@/lib/form-answers"
import { emptyContent, OTHER, type FormAnswer, type FormContent, type FormReport } from "@/lib/form-model"

const content: FormContent = {
  ...emptyContent(),
  hidden: ["class"],
  questions: [
    { id: "who", kind: "contact", title: "Who are you?", parts: ["first", "email"] },
    { id: "day", kind: "choice", title: "Which day?", many: true, other: true, options: [{ id: "sat", label: "Saturday" }, { id: "sun", label: "Sunday" }] },
    { id: "stars", kind: "rating", title: "How was it?", max: 5 },
    { id: "why", kind: "long", title: "Why?" },
  ],
}
const answer = (id: string, values: FormAnswer["values"], more: Partial<FormAnswer> = {}): FormAnswer => ({ id, formId: "f", startedAt: "2026-05-04T10:00:00Z", finishedAt: "2026-05-04T10:01:30Z", values, hidden: { class: "gift" }, score: 0, device: "phone", ...more })
const ANSWERS = [
  answer("a", { who: { first: "Ada", email: "ada@example.com" }, day: ["sat"], stars: 5, why: "The glaze" }),
  answer("b", { who: { first: "Ben" }, day: ["sat", "sun"], stars: 4 }, { device: "computer" }),
  answer("c", { day: [`${OTHER}Monday`], stars: 1, why: "Too cold" }),
  answer("d", { day: ["sun"], stars: 1, why: "Buy this" }, { spam: true }),
]
const REPORT: FormReport = { on: true, slug: "x", title: "May", text: "", numbers: true, texts: true, hide: [] }

describe("columns", () => {
  it("keeps the order and the hidden ones, and puts a new question at the end", () => {
    const ids = columnsOf(content, { order: ["why", "tags", "day"], hide: ["day"] })
    expect(ids.slice(0, 3).map((one) => [one.id, one.on])).toEqual([["why", true], ["tags", true], ["day", false]])
    expect(ids.find((one) => one.id === "stars")?.on).toBe(true)
    expect(ids.find((one) => one.id === "device")?.on).toBe(false)
  })
  it("says the time, the tags and what came with the link", () => {
    expect([cellOf({ id: "took" }, ANSWERS[0]), cellOf({ id: "tags" }, { ...ANSWERS[0], tags: ["a", "b"] }), cellOf({ id: "hidden:class" }, ANSWERS[0])]).toEqual(["90", "a, b", "gift"])
  })
  it("writes a file no spreadsheet runs", () => {
    const csv = toCsv(content, [answer("a", { why: '=1+1,"x"' }), answer("b", { why: "+1 555 010 0100" })])
    expect(csv).toContain(`"'=1+1,""x"""`)
    expect(csv).toContain(",+1 555 010 0100,")
  })
  it("writes only the columns that are on, with the sign that was asked for", () => {
    const columns = columnsOf(content, { order: ["stars"], hide: ["who", "day", "why", "hidden:class", "tags"] })
    expect(toCsv(content, ANSWERS.slice(0, 1), { columns, between: ";" }).split("\r\n")[0]).toBe("Started;Finished;How was it?")
    expect(JSON.parse(toJson(content, ANSWERS.slice(0, 1), columns))[0].answers).toEqual([{ id: "stars", title: "How was it?", answer: "5" }])
  })
})

describe("how a quiz went", () => {
  const quiz: FormContent = { ...emptyContent(), quiz: { by: "right" }, questions: [{ id: "a", kind: "yesno", title: "A", right: ["true"] }, { id: "b", kind: "text", title: "B", right: ["Slip"] }] }
  const said = (id: string, values: FormAnswer["values"], score: number, more: Partial<FormAnswer> = {}): FormAnswer => ({ id, formId: "f", startedAt: "2026-01-02T10:00:00Z", finishedAt: "2026-01-02T10:01:00Z", values, hidden: {}, score, device: "phone", endingId: quiz.endings[0].id, ...more })
  const answers = [said("1", { a: true, b: "slip" }, 2), said("2", { a: true, b: "Grog" }, 1), said("3", { a: true, b: "Grog" }, 1), said("4", { a: false }, 0, { finishedAt: undefined })]
  it("counts the finished ones, with the hardest question first", () => {
    const { finished, most, average, spread, questions, endings } = quizOf(quiz, answers)
    expect([finished, most, Math.round(average * 100)]).toEqual([3, 2, 133])
    expect(spread).toEqual([{ score: 0, count: 0 }, { score: 1, count: 2 }, { score: 2, count: 1 }])
    expect(questions.map((one) => [one.question.id, one.answered, one.right])).toEqual([["b", 3, 1], ["a", 3, 3]])
    expect(questions[0].instead).toEqual({ label: "Grog", count: 2 })
    expect(endings[0].count).toBe(3)
  })
  it("has no more than 12 bars, and one for each answer", () => {
    const points: FormContent = { ...quiz, quiz: { by: "points" }, questions: [{ id: "a", kind: "choice", title: "A", options: [{ id: "x", label: "X", points: 100 }, { id: "y", label: "Y", points: -40 }] }] }
    const { spread } = quizOf(points, [said("1", { a: ["y"] }, 0), said("2", { a: ["x"] }, 0)])
    expect(spread[0].score).toBe(-40)
    expect(spread.length).toBeLessThanOrEqual(12)
    expect(spread.reduce((sum, one) => sum + one.count, 0)).toBe(2)
  })
})

describe("a report", () => {
  it("never has who someone is, the ids of answers, or the ones that are not real", () => {
    const page = reportOf(content, ANSWERS, REPORT, Date.parse("2026-05-05T00:00:00Z"))
    expect(page.people).toBe(3)
    expect(page.results.map((one) => one.id)).toEqual(["day", "stars", "why"])
    expect(page.results[2].summary.texts?.map((one) => one.text)).toEqual(["The glaze", "Too cold"])
    const sent = JSON.stringify(page)
    for (const secret of ["Ada", "ada@example.com", "Buy this", '"a"']) expect(sent).not.toContain(secret)
  })
  it("leaves out what the settings leave out", () => {
    const page = reportOf(content, ANSWERS, { ...REPORT, texts: false, numbers: false, hide: ["day"] })
    expect(page.results.map((one) => one.id)).toEqual(["stars"])
    expect(page.numbers).toBeUndefined()
    expect(reportOf(content, ANSWERS, { ...REPORT, days: 7 }, Date.parse("2026-07-01T00:00:00Z")).people).toBe(0)
  })
})

describe("groups", () => {
  it("puts someone who picked two in both, and what they wrote themselves in one", () => {
    expect(splitBy(content, ANSWERS.slice(0, 3), "day").map((one) => [one.label, one.answers.length])).toEqual([["Saturday", 2], ["Sunday", 1], ["Something else", 1]])
    expect(splitBy(content, ANSWERS.slice(0, 3), "device").map((one) => one.label)).toEqual(["Phone", "Computer"])
  })
  it("has an average or a share for each group", () => {
    const groups = splitBy(content, ANSWERS.slice(0, 3), "device")
    const [day, stars] = compare(content, groups, "device")
    expect(stars.average).toEqual([3, 4])
    expect(day.lines?.[0].shares).toEqual([0.5, 1])
    expect(compare(content, splitBy(content, ANSWERS, "day"), "day").map((one) => one.question.id)).toEqual(["stars"])
  })
})

describe("over time", () => {
  const now = new Date(2026, 4, 13)
  const on = (month: number, day: number, stars: number) => answer(`${month}-${day}`, { stars, day: ["sat"] }, { startedAt: new Date(2026, month, day, 9).toISOString() })
  it("starts a week on Monday and leaves a gap where nobody answered", () => {
    const trend = overTime(content.questions[2], [on(4, 11, 4), on(4, 12, 2), on(3, 27, 5), on(4, 3, 3)], "week", 3, now)
    expect(trend.from.map((date) => date.getDate())).toEqual([27, 4, 11])
    expect(trend.lines[0].values).toEqual([4, null, 3])
  })
  it("has a line for each choice", () => {
    const trend = overTime(content.questions[1], [on(4, 11, 4)], "month", 2, now)
    expect(trend.lines.map((line) => line.values)).toEqual([[null, 1], [null, 0], [null, 0]])
  })
})

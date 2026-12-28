import { describe, expect, it } from "vitest"

import { around, daysLeft, findIn, glimpseOf, latestOf, noticesIn, pulseOf, sayChange } from "@/lib/form-home"
import { emptyContent, START_SETTINGS, type FormAnswer, type FormContent, type FormRecord } from "@/lib/form-model"

const NOW = new Date(2026, 4, 20, 12)
const at = (back: number, hour = 9) => new Date(2026, 4, 20 - back, hour).toISOString()
const answer = (id: string, back: number, more: Partial<FormAnswer> = {}): FormAnswer => ({ id, formId: "a", startedAt: at(back), finishedAt: at(back, 10), values: {}, hidden: {}, score: 0, device: "phone", ...more })
const content: FormContent = { ...emptyContent(), questions: [{ id: "name", kind: "text", title: "Your name" }, { id: "mail", kind: "email", title: "Your email" }, { id: "score", kind: "rating", title: "How was it?" }, { id: "words", kind: "long", title: "Tell us more" }] }
const form = (id: string, more: Partial<FormRecord> = {}): FormRecord => ({ id, name: `Form ${id}`, spaceId: "s", createdAt: at(9), updatedAt: at(1), slug: id, draft: content, live: content, settings: START_SETTINGS, invites: [], connections: [], views: 0, answers: 0, ...more })

describe("the numbers of all forms", () => {
  it("count today and the days before it, and leave out spam", () => {
    const pulse = pulseOf([answer("1", 0), answer("2", 6), answer("3", 7), answer("4", 13), answer("5", 14), answer("6", 1, { spam: true }), answer("7", 2, { finishedAt: undefined }), answer("8", 3, { formId: "b" })], 7, NOW)
    expect(pulse.days.map((one) => one.count)).toEqual([1, 0, 0, 1, 0, 0, 1])
    expect([pulse.days[0].date, pulse.days[6].date]).toEqual(["2026-05-14", "2026-05-20"])
    expect([pulse.now, pulse.before]).toEqual([{ started: 4, finished: 3 }, { started: 2, finished: 2 }])
    expect(pulse.forms).toEqual([{ id: "a", now: 2, before: 2 }, { id: "b", now: 1, before: 0 }])
  })
  it("say the change in words", () => {
    expect([sayChange(5, 5), sayChange(5, 0), sayChange(6, 5), sayChange(0, 5), sayChange(40, 5)]).toEqual(["As many as before", "None before", "20% more than before", "100% fewer than before", "8 times as many as before"])
  })
})

describe("the newest answers", () => {
  const all = [answer("old", 5, { values: { words: "The glaze was lovely" } }), answer("new", 1, { starred: true, values: { words: "Too short" } }), answer("open", 0, { finishedAt: undefined, values: { words: "glaze" } }), answer("spam", 0, { spam: true }), answer("gone", 0, { formId: "x" })]
  const ids = (filter = {}) => latestOf(all, [form("a")], filter).map((one) => one.id)
  it("come first, without spam and without forms that are gone", () => {
    expect([ids(), ids({ show: "starred" }), ids({ show: "stopped" }), ids({ formId: "b" })]).toEqual([["new", "old"], ["new"], ["open"], []])
  })
  it("are found by what someone said, also when they did not finish", () => {
    expect([ids({ text: "GLAZE" }), ids({ text: "glaze lovely" }), ids({ text: "nothing" })]).toEqual([["open", "old"], ["old"], []])
  })
  it("say who it is and their own words", () => {
    expect(glimpseOf(content, answer("1", 1, { values: { name: "Mia", mail: "mia@example.com", score: 4, words: "Good" } }))).toMatchObject({ question: "Tell us more", said: "Good" })
    expect(glimpseOf(content, answer("1", 1))).toEqual({ who: "", said: "" })
    const asks: FormContent = { ...content, questions: [{ id: "who", kind: "contact", title: "Who are you?" }] }
    expect(glimpseOf(asks, answer("1", 1, { values: { who: { first: "Mia", last: "Lee" } } })).who).toBe("Mia Lee")
  })
})

describe("what needs a look", () => {
  it("is what fails first, then what ends, fills up and is not out yet", () => {
    const log = (ok: boolean) => [{ id: "1", at: at(1), ok, said: "" }]
    const changed = { ...content, language: "es" }
    const found = noticesIn([
      form("changed", { draft: changed }),
      form("full", { answers: 46, settings: { ...START_SETTINGS, limit: 60 } }),
      form("ends", { settings: { ...START_SETTINGS, closesAt: "2026-05-21" } }),
      form("later", { settings: { ...START_SETTINGS, closesAt: "2026-06-21" } }),
      form("fails", { connections: [{ id: "c", app: "webhook", target: "x", on: true, log: log(false) }] as FormRecord["connections"] }),
      form("fine", { connections: [{ id: "c", app: "webhook", target: "x", on: true, log: log(true) }] as FormRecord["connections"] }),
    ], "2026-05-20")
    expect(found.map((one) => [one.formId, one.title])).toEqual([["fails", "An answer did not get through"], ["ends", "Closes tomorrow"], ["full", "14 places left"], ["changed", "Changes that nobody sees yet"]])
  })
})

describe("the bin and the search", () => {
  it("counts the days that are left", () => {
    expect([0, 1.5, 29.5, 30, 40].map((days) => daysLeft(new Date(NOW.getTime() - days * 86_400_000).toISOString(), NOW.getTime()))).toEqual([30, 29, 1, 0, 0])
  })
  it("puts a title that starts with the word first, and needs every word", () => {
    const all = [["1", "About clay", ""], ["2", "Clay for all", "spring"], ["3", "Rules", "clay"], ["4", "Glaze", ""]].map(([id, title, detail]) => ({ id, group: "Forms", title, detail, href: "#" }))
    expect([findIn(all, "clay"), findIn(all, "clay spring"), findIn(all, " ")].map((found) => found.map((one) => one.id))).toEqual([["2", "1", "3"], ["2"], []])
  })
  it("cuts a long text around the word", () => {
    const long = `${"word ".repeat(40)}glaze ${"after ".repeat(40)}`
    expect(around(long, "glaze")).toMatch(/^….*glaze.*…$/)
    expect(around("Short", "glaze")).toBe("Short")
  })
})

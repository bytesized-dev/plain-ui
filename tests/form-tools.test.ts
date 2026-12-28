import { describe, expect, it } from "vitest"

import { checkForm } from "@/lib/form-check"
import { contrast, emptyContent, isRight, readableOn, wayThrough, type FormContent } from "@/lib/form-model"
import { changesIn, countOpen } from "@/lib/form-review"
import { inEvery, inLanguage, languagesOf, lostNames, pickLanguage, shareDone, textsIn, textState } from "@/lib/form-translate"

const FORM: FormContent = {
  ...emptyContent(),
  welcome: { title: "Hello", button: "Start" },
  questions: [
    { id: "who", kind: "text", title: "Your name?" },
    { id: "day", kind: "choice", title: "Which day, {{who}}?", options: [{ id: "a", label: "Monday" }, { id: "b", label: "Friday" }] },
    { id: "rate", kind: "scale", title: "How was it?", low: "Bad", high: "Good" },
  ],
  endings: [{ id: "end", title: "Thanks", button: { label: "Our shop", href: "https://example.com" } }],
}
const spanish = { "welcome.title": { text: "Hola", from: "Hello" }, "day.title": { text: "¿Qué día, {{who}}?", from: "Which day, {{who}}?" }, "day.option.a": { text: "Lunes", from: "Monday" }, "end.label": { text: "Tienda", from: "Our shop" }, "rate.low": { text: "Mal", from: "Awful" } }
const BOTH: FormContent = { ...FORM, words: { next: "Go" }, translations: { es: spanish, fr: {} } }

describe("a form in more languages", () => {
  it("lists every text that has words, in the order people read them", () => {
    expect(textsIn(FORM).map((one) => one.key)).toEqual(["welcome.title", "welcome.button", "who.title", "day.title", "day.option.a", "day.option.b", "rate.title", "rate.low", "rate.high", "end.title", "end.label"])
  })
  it("knows what is there, what is missing, and what is older than its text", () => {
    expect(textState({ key: "day.option.a", text: "Monday" }, spanish)).toBe("done")
    expect(textState({ key: "day.option.b", text: "Friday" }, spanish)).toBe("missing")
    expect(textState({ key: "rate.low", text: "Bad" }, spanish)).toBe("old")
    expect(shareDone(BOTH, "es")).toBeCloseTo(4 / 11)
    expect(shareDone(BOTH, "fr")).toBe(0)
  })
  it("offers only a language that has a text", () => expect(languagesOf(BOTH)).toEqual(["en", "es"]))
  it("says a text in the language, and leaves the rest and the ids as they are", () => {
    const es = inLanguage(BOTH, "es")
    expect(es.welcome).toMatchObject({ title: "Hola", button: "Start" })
    expect(es.questions[1]).toMatchObject({ id: "day", title: "¿Qué día, {{who}}?", options: [{ id: "a", label: "Lunes" }, { id: "b", label: "Friday" }] })
    expect(es.endings[0].button).toEqual({ label: "Tienda", href: "https://example.com" })
    expect(es.language).toBe("es")
    expect(es.words).toBeUndefined()
  })
  it("is the form itself in its own language, and in one it does not have", () => {
    for (const language of ["en", "fr", "de", undefined]) expect(inLanguage(BOTH, language)).toBe(BOTH)
  })
  it("starts with the first language that someone asks for and the form has", () => {
    expect(pickLanguage(["en", "es"], [null, "fr-FR", "ES-mx", "en"])).toBe("es")
    expect(pickLanguage(["en", "es"], ["xx"])).toBe("en")
  })
  it("sees that the place of an answer got lost", () => {
    expect(lostNames("Hi {{who}} and {{day}}", "Hola {{who}}")).toEqual(["{{day}}"])
    expect(lostNames("Hi", "Hola")).toEqual([])
  })
})

describe("rules and points of a translated form", () => {
  const quiz: FormContent = {
    ...FORM,
    quiz: { by: "right" },
    variables: [{ id: "picked", name: "Picked", kind: "text", start: "" }],
    questions: [
      { id: "day", kind: "choice", title: "Which day?", options: [{ id: "a", label: "Monday" }, { id: "b", label: "Friday" }], acts: [{ id: "x", match: "all", tests: [], about: "picked", does: "set", value: "{{day}}" }] },
      { id: "color", kind: "text", title: "Which colour?", right: ["red"], rules: [{ id: "r", match: "all", tests: [{ about: "picked", is: "is", value: "Monday" }], goTo: "end" }] },
      { id: "rest", kind: "text", title: "The rest" },
    ],
    translations: { es: { "day.option.a": { text: "Lunes", from: "Monday" }, "color.right.red": { text: "rojo", from: "red" } } },
  }
  it("go the same way in every language", () => {
    const way = (language: string) => wayThrough(inLanguage(quiz, language), { day: ["a"], color: "Red" })
    expect(way("en").variables).toEqual({ picked: "Monday" })
    expect(way("en").ids).toEqual(["day", "color"])
    expect(way("es")).toEqual(way("en"))
  })
  it("take a typed word in either language as right", () => {
    expect(textsIn(quiz).map((one) => one.key)).toContain("color.right.red")
    const es = inLanguage(quiz, "es")
    expect(["rojo", "red", "azul"].map((word) => isRight(es.questions[1], word))).toEqual([true, true, false])
    expect(wayThrough(es, { day: ["a"], color: "Rojo" }).score).toBe(1)
    expect(isRight(inEvery(quiz).questions[1], "rojo")).toBe(true)
    expect(isRight(quiz.questions[1], "rojo")).toBe(false)
  })
})

describe("versions and comments", () => {
  it("says what is new, gone, changed and moved", () => {
    const [who, day, rate] = FORM.questions
    const after: FormContent = { ...FORM, welcome: null, questions: [{ ...day, title: "What day?", required: true }, who, { id: "new", kind: "text", title: "Why?" }], theme: { ...FORM.theme, page: "#000000" } }
    const found = changesIn(FORM, after)
    expect(found.map((one) => [one.kind, one.about])).toEqual([["gone", "welcome"], ["changed", "day"], ["changed", "day"], ["new", "new"], ["gone", rate.id], ["moved", ""], ["changed", ""]])
    expect(found[1]).toMatchObject({ from: "Which day, [answer 1]?", to: "What day?" })
  })
  it("says nothing when nothing changed, or only what is gone shifted the rest", () => {
    expect(changesIn(FORM, structuredClone(FORM))).toEqual([])
    expect(changesIn(FORM, { ...FORM, questions: FORM.questions.slice(1) }).map((one) => one.kind)).toEqual(["gone"])
  })
  it("says that more than the title of the welcome changed", () => {
    const after = { ...FORM, welcome: { title: "Hi", button: "Go" } }
    expect(changesIn(FORM, after).map((one) => [one.about, one.from])).toEqual([["welcome", "Hello"], ["welcome", undefined]])
  })
  it("counts the open comments of a part", () => {
    const note = (about: string, done = false) => ({ id: about, formId: "f", about, by: { id: "a", name: "A" }, at: "", text: "", replies: [], done })
    expect(countOpen([note("who"), note("who"), note("who", true), note("day", true)])).toEqual({ who: 2 })
  })
})

describe("the check", () => {
  const found = (content: FormContent) => checkForm(content).flatMap((one) => one.findings)
  it("finds nothing in a form that is fine", () => expect(found(FORM)).toEqual([]))
  it("finds a colour that is too faint, and the nearest one that is not", () => {
    const faint = { ...FORM, theme: { ...FORM.theme, page: "#ffffff", answer: "#cccccc" } }
    const [one, ...more] = found(faint)
    expect([one.level, more.length]).toEqual(["must", 0])
    expect(contrast(one.fixed!.theme.answer, "#ffffff")).toBeGreaterThanOrEqual(4.5)
    expect(found(one.fixed!)).toEqual([])
    expect(readableOn("#111111", "#ffffff")).toBe("#111111")
    expect(contrast(readableOn("#333333", "#000000"), "#000000")).toBeGreaterThanOrEqual(4.5)
  })
  it.each([
    ["no words", { id: "x", kind: "text", title: " " }, "must", false],
    ["a choice without words", { id: "x", kind: "picture", title: "Pick", options: [{ id: "a", label: "" }] }, "must", false],
    ["a line without words", { id: "x", kind: "grid", title: "Rate", options: [{ id: "a", label: "Good" }], rows: [{ id: "r", label: " " }] }, "must", false],
    ["a box without words", { id: "x", kind: "tick", title: "Agree?", label: "" }, "must", false],
    ["a voice that is needed", { id: "x", kind: "voice", title: "Say it", required: true }, "must", true],
    ["a vague button", { id: "x", kind: "statement", title: "Read", button: "Click here" }, "should", false],
    ["a long question", { id: "x", kind: "text", title: "why ".repeat(40) }, "should", false],
    ["capitals", { id: "x", kind: "text", title: "READ THIS TO THE END" }, "should", false],
    ["a long list", { id: "x", kind: "choice", title: "Pick", options: Array.from({ length: 13 }, (_, n) => ({ id: `${n}`, label: `${n}` })) }, "should", true],
  ] as const)("finds %s", (_name, question, level, fixes) => {
    const all = found({ ...FORM, questions: [question as unknown as FormContent["questions"][number]] })
    expect(all).toHaveLength(1)
    expect(all[0]).toMatchObject({ about: "x", level })
    expect(!!all[0].fixed).toBe(fixes)
    if (all[0].fixed) expect(found(all[0].fixed)).toEqual([])
  })
})

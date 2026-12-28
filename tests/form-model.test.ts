import { describe, expect, it } from "vitest"

import { changeKind, changeVariable, contrast, dropOff, emptyContent, fillIn, filterAnswers, fits, freeSlug, HIDDEN, isRight, hardToRead, inkOn, isChanged, issuesIn, makeQuestion, NONE, OTHER, pagesOf, perDay, problemWith, readQuestions, sayAct, sayRight, sayRule, sayValue, scoreOf, slugOf, START_SETTINGS, stateOf, summarize, timesFrom, usualTime, wayThrough, without, type FormAnswer, type FormContent, type FormQuestion } from "@/lib/form-model"
import { mapOf } from "@/lib/form-map"
import { FORM_LANGUAGES, sayProblem, wordsFor } from "@/lib/form-words"
import { TEMPLATES } from "@/components/parley/app/templates"
import { THEMES } from "@/components/parley/app/themes"
import { takeBack } from "@/components/parley/app/store"
import { embedCode } from "@/components/parley/blocks/embed"
import { optionsOf } from "@/components/parley/blocks/question"

const ask = (id: string, more: Partial<FormQuestion> = {}): FormQuestion => ({ id, kind: "text", title: id, ...more })
const form = (questions: FormQuestion[], more: Partial<FormContent> = {}): FormContent => ({ ...emptyContent(), endings: [{ id: "end", title: "End" }, { id: "other", title: "Other" }], questions, ...more })
const answer = (values: FormAnswer["values"], more: Partial<FormAnswer> = {}): FormAnswer => ({ id: "1", formId: "f", startedAt: "2026-01-02T10:00:00Z", finishedAt: "2026-01-02T10:01:00Z", values, hidden: {}, score: 0, device: "phone", ...more })

describe("the way through a form", () => {
  const branching = form([
    ask("a", { kind: "yesno", rules: [{ id: "r", match: "all", tests: [{ about: "a", is: "is", value: "false" }], goTo: "c" }] }),
    ask("b", { next: "other" }),
    ask("c"),
  ])

  it("follows the rules, then where everyone goes", () => {
    expect(wayThrough(branching, { a: false }).ids).toEqual(["a", "c"])
    expect(wayThrough(branching, { a: false }).ending.id).toBe("end")
    expect(wayThrough(branching, { a: true }).ids).toEqual(["a", "b"])
    expect(wayThrough(branching, { a: true }).ending.id).toBe("other")
  })

  it("never goes back, so it always ends", () => {
    const loop = form([ask("a"), ask("b", { next: "a" })])
    expect(wayThrough(loop, {}).ids).toEqual(["a", "b"])
    expect(issuesIn(loop).some((issue) => issue.text.includes("jumps back"))).toBe(true)
  })

  it("does not look at an answer from a way they left", () => {
    const content = form([
      ask("a", { kind: "yesno", rules: [{ id: "r", match: "all", tests: [{ about: "a", is: "is", value: "false" }], goTo: "c" }] }),
      ask("b"),
      ask("c", { rules: [{ id: "r2", match: "all", tests: [{ about: "b", is: "answered", value: "" }], goTo: "other" }] }),
    ])
    expect(wayThrough(content, { a: false, b: "old" }).ending.id).toBe("end")
    expect(wayThrough(content, { a: true, b: "new" }).ending.id).toBe("other")
  })

  it("counts points and goes by the score", () => {
    const quiz = form([ask("a", { kind: "choice", options: [{ id: "x", label: "X", points: 2 }, { id: "y", label: "Y" }], rules: [{ id: "r", match: "all", tests: [{ about: "score", is: "over", value: "1" }], goTo: "other" }] })])
    expect(scoreOf(quiz, { a: ["x"] }, ["a"])).toBe(2)
    expect(wayThrough(quiz, { a: ["x"] }).ending.id).toBe("other")
    expect(wayThrough(quiz, { a: ["y"] }).ending.id).toBe("end")
  })
})

describe("points, variables and values from the link", () => {
  const price = form(
    [
      ask("people", { kind: "number", acts: [{ id: "1", match: "all", tests: [], does: "set", about: "price", value: "{{people}}" }, { id: "2", match: "all", tests: [{ about: "people", is: "over", value: "10" }], does: "tag", about: "", value: "Big group" }] }),
      ask("make", { kind: "yesno", acts: [{ id: "3", match: "all", tests: [{ about: "make", is: "is", value: "true" }], does: "times", about: "price", value: "45" }] }),
      ask("mail", { title: "That is ${{price}}", rules: [{ id: "r", match: "all", tests: [{ about: HIDDEN + "source", is: "is", value: "poster" }, { about: "price", is: "over", value: "500" }], goTo: "other" }] }),
    ],
    { variables: [{ id: "price", name: "price", kind: "number", start: "0" }], hidden: ["source"] },
  )
  it("changes a number on the way, gives tags and shows it in a text", () => {
    const way = wayThrough(price, { people: 12, make: true })
    expect([way.variables.price, way.tags, way.ending.id]).toEqual([540, ["Big group"], "end"])
    expect(fillIn("That is ${{price}}", price, { people: 1200, make: true })).toBe("That is $54,000")
    expect(wayThrough(price, { people: 4, make: false }).variables.price).toBe(4)
  })
  it("can go by a variable and by a value from the link", () => {
    expect(wayThrough(price, { people: 12, make: true }, { source: "poster" }).ending.id).toBe("other")
    expect(wayThrough(price, { people: 2, make: true }, { source: "poster" }).ending.id).toBe("end")
  })
  it("adds without the small mistakes of a computer", () => {
    const add = (id: string) => ({ id, match: "all" as const, tests: [], does: "add" as const, about: "sum", value: id })
    expect(wayThrough(form([ask("a", { acts: [add("0.1"), add("0.2")] })], { variables: [{ id: "sum", name: "sum", kind: "number", start: "" }] }), {}).variables.sum).toBe(0.3)
  })
  it("shows a number as it is by then, without the steps that come later", () => {
    const later = form([ask("a"), ask("b"), ask("c", { acts: [{ id: "1", match: "all", tests: [], does: "add", about: "sum", value: "1,5" }] })], { variables: [{ id: "sum", name: "sum", kind: "number", start: "0" }] })
    expect(wayThrough(later, {}, {}, "b").variables.sum).toBe(0)
    expect(wayThrough(later, {}).variables.sum).toBe(1.5)
  })
  it("takes the sums away when a number becomes a text", () => {
    const text = changeVariable(price, "price", "text")
    expect(text.questions.flatMap((one) => one.acts ?? []).map((one) => one.does)).toEqual(["set", "tag"])
    expect(text.variables?.[0]).toMatchObject({ kind: "text", start: "" })
  })
  it("says a step in words, and takes everything out with the variable", () => {
    expect(sayAct(price, price.questions[1].acts![0])).toBe("When answer 2 is “Yes”, multiply price by 45.")
    const gone = without(price, "price")
    expect(gone.variables).toEqual([])
    expect(gone.questions.flatMap((one) => one.acts ?? []).map((one) => one.does)).toEqual(["tag"])
    expect(gone.questions[2].title).toBe("That is $")
    expect(gone.questions[2].rules).toEqual([])
    expect(without(price, HIDDEN + "source").hidden).toEqual([])
    expect(issuesIn({ ...price, variables: [] }).some((one) => one.text.includes("gone"))).toBe(true)
  })
})

describe("a quiz", () => {
  const pick = (id: string, more: Partial<FormQuestion> = {}) => ask(id, { kind: "choice", options: [{ id: "x", label: "X", points: 2, leads: "other" }, { id: "y", label: "Y", points: -1, leads: "end" }], ...more })
  it("knows a right answer in every form it can have", () => {
    expect(isRight(ask("a", { right: ["Slip", "wet clay"] }), " slip ")).toBe(true)
    expect(isRight(ask("a", { kind: "yesno", right: ["false"] }), false)).toBe(true)
    expect(isRight(ask("a", { kind: "number", right: ["2"] }), 2)).toBe(true)
    expect(isRight(pick("a", { many: true, right: ["x", "y"] }), ["x"])).toBe(false)
    expect(isRight(pick("a", { many: true, right: ["x", "y"] }), ["y", "x"])).toBe(true)
    expect(isRight(pick("a", { right: ["x"] }), undefined)).toBe(false)
    expect(isRight(pick("a"), ["x"])).toBeUndefined()
    expect(sayRight(pick("a", { many: true, right: ["x", "y"] }))).toBe("X, Y")
  })
  it("counts right answers, and gives the highest ending they reach", () => {
    const quiz = form([pick("a", { right: ["x"] }), pick("b", { right: ["y"] })], { quiz: { by: "right" }, endings: [{ id: "low", title: "" }, { id: "all", title: "", from: 2 }, { id: "some", title: "", from: 1 }] })
    const ends = (a: string, b: string) => { const way = wayThrough(quiz, { a: [a], b: [b] }); return [way.score, way.ending.id] }
    expect([ends("y", "x"), ends("x", "x"), ends("x", "y")]).toEqual([[0, "low"], [1, "some"], [2, "all"]])
  })
  it("reads a number the way people write it", () => {
    expect(isRight(ask("a", { kind: "number", right: ["1,000"] }), 1000)).toBe(true)
    expect(isRight(ask("a", { kind: "number", right: ["1,000"] }), 1)).toBe(false)
    expect(isRight(ask("a", { kind: "number", right: ["2.0"] }), 2)).toBe(true)
  })
  it("forgets a right choice that was deleted, and says so when none is left", () => {
    expect(isRight(pick("a", { many: true, right: ["x", "gone"] }), ["x"])).toBe(true)
    expect(sayRight(pick("a", { many: true, right: ["x", "gone"] }))).toBe("X")
    expect(issuesIn(form([pick("a", { right: ["gone"] })], { quiz: { by: "right" } })).some((one) => one.text.includes("lost its right answer"))).toBe(true)
  })
  it("keeps the right answer and the steps when the choices stay", () => {
    const acts = [{ id: "1", match: "all" as const, tests: [{ about: "a", is: "is" as const, value: "x" }], does: "add" as const, about: "score", value: "1" }]
    const now = changeKind(pick("a", { right: ["x"], explain: "Why", acts }), "dropdown")
    expect([now.right, now.explain, now.acts?.length]).toEqual([["x"], "Why", 1])
    const text = changeKind(pick("a", { right: ["x"], acts }), "long")
    expect([text.right, text.acts]).toEqual([undefined, undefined])
  })
  it("ends on the type that was picked most, and a rule still wins", () => {
    const quiz = form([pick("a"), pick("b"), pick("c")], { quiz: { by: "picks" } })
    expect(wayThrough(quiz, { a: ["x"], b: ["y"], c: ["x"] }).ending.id).toBe("other")
    expect(wayThrough(quiz, { a: ["y"], b: ["y"], c: ["x"] }).ending.id).toBe("end")
    expect(wayThrough(form([pick("a", { next: "end" })], { quiz: { by: "picks" } }), { a: ["x"] }).ending.id).toBe("end")
  })
})

describe("the map of a form", () => {
  const content = form([ask("a", { kind: "yesno", rules: [{ id: "r", match: "all", tests: [{ about: "a", is: "is", value: "false" }], goTo: "c" }] }), ask("b", { next: "other" }), ask("c")])
  it("puts everything after what leads to it, and no two in one place", () => {
    const { parts, lines, columns } = mapOf(content)
    const at = Object.fromEntries(parts.map((one) => [one.id, one]))
    for (const line of lines) expect(at[line.to].column).toBeGreaterThan(at[line.from].column)
    expect(new Set(parts.map((one) => `${one.column} ${one.row}`)).size).toBe(parts.length)
    expect(Math.max(...parts.map((one) => one.column))).toBe(columns - 1)
    expect(lines.map((one) => `${one.from} ${one.to}`).sort()).toEqual(["a b", "a c", "b other", "c end"])
  })
  it("sees what nobody can reach", () => {
    const lost = mapOf(form([ask("a", { next: "c" }), ask("b"), ask("c")])).parts.filter((one) => one.lost).map((one) => one.id)
    expect(lost).toEqual(["b", "other"])
  })
  it("takes a very long form", () => {
    expect(mapOf(form(Array.from({ length: 80 }, (_, n) => ask(`q${n}`)))).columns).toBe(81)
  })
})

describe("checking an answer", () => {
  it("finds what is wrong", () => {
    expect(problemWith(ask("a", { required: true }), "  ")?.key).toBe("needed")
    expect(problemWith(ask("a", { kind: "email" }), "jo@example")?.key).toBe("email")
    expect(problemWith(ask("a", { kind: "email" }), "jo@example.com")).toBeNull()
    expect(problemWith(ask("a", { kind: "phone" }), "12")?.key).toBe("phone")
    expect(problemWith(ask("a", { kind: "link" }), "example.com/a")).toBeNull()
    expect(problemWith(ask("a", { kind: "number", max: 5 }), 9)).toEqual({ key: "most", n: 5 })
    expect(problemWith(ask("a", { kind: "consent", required: true }), false)?.key).toBe("consent")
    expect(problemWith({ ...makeQuestion("choice"), other: true }, [OTHER])?.key).toBe("other")
  })

  it("has every word in every language", () => {
    for (const { value } of FORM_LANGUAGES) {
      const words = wordsFor(value)
      expect(Object.keys(words)).toEqual(Object.keys(wordsFor("en")))
      expect(sayProblem({ key: "most", n: 5 }, words)).toContain("5")
    }
  })
})

describe("the newer kinds", () => {
  it("checks a format, a day, a signature and a payment", () => {
    const plate = ask("a", { shape: "AA-99*" })
    expect(problemWith(plate, "ÉB-12x")).toBeNull()
    for (const wrong of ["AB-1", "1B-123", "AB/123", "AB-12-"]) expect(problemWith(plate, wrong)?.key, wrong).toBe("shape")
    const day = ask("a", { kind: "date", after: "2026-01-05", before: "2026-01-09" })
    expect(["2026-01-04", "2026-01-05", "2026-01-09", "2026-01-10"].map((one) => problemWith(day, one)?.key)).toEqual(["early", undefined, undefined, "late"])
    expect(sayProblem({ key: "late", n: "2026-01-09" }, wordsFor("en"))).toBe("Not after January 9, 2026.")
    const sign = ask("a", { kind: "signature" })
    expect(problemWith(sign, { path: "M10 10Q12 12 13 13L20 20M5 5h0.1" })).toBeNull()
    expect(problemWith(sign, { path: '"><script>' })?.key).toBe("sign")
    expect(problemWith(ask("a", { kind: "payment", required: true }), undefined)?.key).toBe("pay")
    expect(problemWith(ask("a", { kind: "tick", required: true }), undefined)?.key).toBe("tick")
  })

  it("counts none of these as an answer, and knows the fewest", () => {
    const question = ask("a", { kind: "choice", many: true, least: 2, none: true, options: [{ id: "x", label: "X" }, { id: "y", label: "Y" }] })
    expect(problemWith(question, ["x"])).toEqual({ key: "few", n: 2 })
    expect(problemWith(question, [NONE])).toBeNull()
    expect(summarize(question, [answer({ a: [NONE] }), answer({ a: ["x", "y"] })]).bars!.map((bar) => bar.count)).toEqual([1, 1, 1])
    expect(sayValue(question, [NONE])).toBe("None of these")
  })

  it("puts joined questions on one page, also when a rule skips one of them", () => {
    const content = form([ask("a", { kind: "yesno", rules: [{ id: "r", match: "all", tests: [{ about: "a", is: "is", value: "false" }], goTo: "c" }] }), ask("b", { joined: true }), ask("c", { joined: true }), ask("d"), ask("e", { joined: true })])
    const pages = (values: FormAnswer["values"]) => pagesOf(content, wayThrough(content, values).ids)
    expect(pages({ a: true })).toEqual([["a", "b", "c"], ["d", "e"]])
    expect(pages({ a: false })).toEqual([["a", "c"], ["d", "e"]])
    /* A jump over a question that starts a page doesn't pull the rest of it up. */
    const jump = form([ask("a", { next: "c" }), ask("b"), ask("c", { joined: true })])
    expect(pagesOf(jump, wayThrough(jump, {}).ids)).toEqual([["a"], ["c"]])
    /* Who stops on a page has seen all of it. */
    expect(dropOff(content, [answer({ a: true }, { finishedAt: undefined, lastId: "d" })]).map((one) => one.seen)).toEqual([1, 1, 1, 1, 1])
  })

  it("offers the times that are still to come, on the clock of the owner", () => {
    const times = { minutes: 60, days: [1, 2], from: "09:00", to: "11:30", zone: "Asia/Manila" }
    /* A Monday, 9:30 in Manila. */
    const now = new Date("2026-01-05T01:30:00Z")
    expect(timesFrom(times, "2026-01-05", 7, now)).toEqual(["2026-01-05T10:00", "2026-01-06T09:00", "2026-01-06T10:00"])
    expect(timesFrom({ ...times, minutes: 0 }, "2026-01-05", 7, now)).toEqual([])
  })

  it("sums up a slider and what was paid", () => {
    const slider = ask("a", { kind: "slider", min: 0, max: 10, unit: "$", unitFirst: true })
    const answers = [0, 1, 2, 9, 10].map((n) => answer({ a: n }, { id: String(n) }))
    const { bars, average } = summarize(slider, answers)
    expect(average).toBe(4.4)
    expect(bars!.map((bar) => bar.count)).toEqual([2, 1, 0, 0, 2])
    expect(bars![0].label).toBe("$0 to $2")
    for (const bar of bars!) expect(filterAnswers(form([slider]), answers, { said: { about: "a", id: bar.id } })).toHaveLength(bar.count)
    const paid = (amount: string, currency = "USD") => answer({ p: { id: "1", amount, currency } })
    const price = ask("p", { kind: "payment", price: 1250 })
    expect(summarize(price, [paid("1250"), paid("1250")]).total).toBe("$25.00")
    expect(summarize(price, [paid("1250"), paid("1250", "EUR")]).total).toBeUndefined()
  })
})

describe("what goes wrong around the newer kinds", () => {
  it("doesn't take a time that is over or was never offered", () => {
    const booking = ask("a", { kind: "booking", times: { minutes: 60, days: [0, 1, 2, 3, 4, 5, 6], from: "10:00", to: "12:00", zone: "UTC" } })
    const next = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10)
    expect(problemWith(booking, `${next}T11:00`)).toBeNull()
    expect(problemWith(booking, `${next}T11:30`)?.key).toBe("gone")
    expect(problemWith(booking, "2024-01-02T10:00")?.key).toBe("gone")
  })

  it("allows a day on either side of today for a server on another clock", () => {
    const day = (n: number) => { const date = new Date(); date.setDate(date.getDate() + n); return date.toLocaleDateString("sv-SE") }
    const question = ask("a", { kind: "date", after: "today", before: "today" })
    expect(problemWith(question, day(0))).toBeNull()
    expect([problemWith(question, day(-1))?.key, problemWith(question, day(1))?.key]).toEqual(["early", "late"])
    expect([problemWith(question, day(-1), 1), problemWith(question, day(1), 1)]).toEqual([null, null])
  })

  it("names a fewest that nobody can reach, and forgets a No that became a box", () => {
    const options = [{ id: "x", label: "X" }, { id: "y", label: "Y" }]
    const many = (more: Partial<FormQuestion>) => issuesIn(form([ask("a", { kind: "choice", many: true, options, ...more })])).length
    expect([many({ least: 2 }), many({ least: 3 }), many({ least: 3, other: true }), many({ least: 2, most: 1 })]).toEqual([0, 1, 0, 1])
    expect(summarize(ask("a", { kind: "tick" }), [answer({ a: true }), answer({ a: false })]).answered).toBe(1)
  })
})

describe("working on a form", () => {
  it("keeps the choices when the kind changes", () => {
    const question = makeQuestion("choice", "Pick")
    expect(changeKind(question, "dropdown").options).toEqual(question.options)
    expect(changeKind(question, "text").options).toBeUndefined()
  })

  it("takes a question out with all that needs it", () => {
    const content = without(form([ask("a"), ask("b", { title: "Hi {{a}}", rules: [{ id: "r", match: "all", tests: [{ about: "a", is: "answered", value: "" }], goTo: "end" }] })]), "a")
    expect(content.questions).toEqual([{ ...ask("b", { title: "Hi " }), next: undefined, text: undefined, rules: [] }])
  })

  it("reads questions from a text", () => {
    const questions = readQuestions("1. What is your name?*\n2) How did you hear about us?\n- A friend\n- The market\nYour email")
    expect(questions.map(({ kind, title, required }) => [kind, title, !!required])).toEqual([["text", "What is your name?", true], ["choice", "How did you hear about us?", false], ["email", "Your email", false]])
    expect(questions[1].options?.map((option) => option.label)).toEqual(["A friend", "The market"])
  })

  it("makes a link of a name", () => expect(slugOf("Éclair & Tea: Sign-up!")).toBe("eclair-tea-sign-up"))

  it("knows when it is closed", () => {
    const record = { live: emptyContent(), answers: 3, settings: START_SETTINGS }
    expect(stateOf(record, "2026-05-01")).toBe("live")
    expect(stateOf({ ...record, settings: { ...START_SETTINGS, limit: 3 } }, "2026-05-01")).toBe("closed")
    expect(stateOf({ ...record, settings: { ...START_SETTINGS, closesAt: "2026-05-01" } }, "2026-05-01")).toBe("live")
    expect(stateOf({ ...record, settings: { ...START_SETTINGS, closesAt: "2026-05-01" } }, "2026-05-02")).toBe("closed")
    expect(isChanged({ ...record, draft: record.live } as never)).toBe(false)
  })
})

describe("the answers", () => {
  const content = form([ask("name"), { ...ask("stars"), kind: "rating", max: 5 }])

  it("puts an earlier answer into a text", () => {
    expect(fillIn("Hi {{name}}, {{plan}}", content, { name: "Jo" }, { plan: "pro" })).toBe("Hi Jo, pro")
    expect(sayValue({ ...makeQuestion("choice"), options: [{ id: "x", label: "Tea" }] }, ["x", `${OTHER}Milk`])).toBe("Tea, Milk")
  })

  it("adds them up", () => {
    const all = [answer({ stars: 5 }), answer({ stars: 3 }), answer({})]
    expect(summarize(content.questions[1], all)).toMatchObject({ answered: 2, average: 4 })
    const left = dropOff(content, [answer({ name: "Jo", stars: 4 }), answer({ name: "Al" }, { finishedAt: undefined, lastId: "stars" })])
    expect(left.map(({ seen, left: gone }) => [seen, gone])).toEqual([[2, 0], [2, 1]])
  })

})

describe("what it starts with", () => {
  it("has themes that are easy to read", () => {
    for (const theme of THEMES) {
      expect(hardToRead(theme), theme.name).toEqual([])
      expect(contrast(inkOn(theme.button), theme.button), theme.name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it("has templates that can go out as they are", () => {
    for (const template of TEMPLATES) expect(issuesIn(template.content), template.name).toEqual([])
  })
})

describe("reading many answers", () => {
  const content = form([ask("a", { kind: "choice", options: [{ id: "x", label: "Red" }, { id: "y", label: "Blue" }], other: true }), ask("b", { title: "Why?" })])
  const now = Date.parse("2026-01-10T12:00:00Z")
  const answers = [
    answer({ a: ["x"], b: "The colour of clay" }, { id: "1", starred: true }),
    answer({ a: ["y"] }, { id: "2", tags: ["Later"], finishedAt: undefined }),
    answer({ a: [`${OTHER}Green`], b: "Grass" }, { id: "3", startedAt: "2026-01-09T10:00:00Z", finishedAt: "2026-01-09T10:05:00Z" }),
  ]
  const ids = (filter: Parameters<typeof filterAnswers>[2]) => filterAnswers(content, answers, filter, now).map((one) => one.id)

  it("finds them by each part of the filter, and by all at once", () => {
    expect(ids({})).toEqual(["1", "2", "3"])
    expect(ids({ days: 7 })).toEqual(["3"])
    expect(ids({ state: "stopped" })).toEqual(["2"])
    expect(ids({ starred: true })).toEqual(["1"])
    expect(ids({ tag: "Later" })).toEqual(["2"])
    expect(ids({ said: { about: "a", id: "x" } })).toEqual(["1"])
    expect(ids({ said: { about: "a", id: OTHER } })).toEqual(["3"])
    expect(ids({ words: "CLAY colour" })).toEqual(["1"])
    expect(ids({ words: "green", state: "stopped" })).toEqual([])
  })

  it("has as many in a bar as the filter finds", () => {
    for (const bar of summarize(content.questions[0], answers).bars!) expect(ids({ said: { about: "a", id: bar.id } }), bar.label).toHaveLength(bar.count)
  })

  it("counts each day, with the days nobody came", () => {
    const at = (day: number) => new Date(2026, 0, day, 12).toISOString()
    const days = perDay([1, 3, 3].map((day) => answer({}, { finishedAt: at(day) })), 4, new Date(2026, 0, 4, 9))
    expect(days.map((day) => day.count)).toEqual([1, 0, 2, 0])
    expect(days[3].date.getDate()).toBe(4)
  })

  it("is not moved by one tab left open", () => {
    const took = (seconds: number) => answer({}, { finishedAt: new Date(Date.parse("2026-01-02T10:00:00Z") + seconds * 1000).toISOString() })
    expect(usualTime([took(60), took(80), took(90_000)])).toBe(80)
    expect(usualTime([took(60), took(80)])).toBe(70)
    expect(usualTime([answer({}, { finishedAt: undefined })])).toBeUndefined()
  })
})

describe("words about a form", () => {
  it("says a rule", () => {
    const content = form([ask("a", { kind: "yesno", title: "Coming?" })])
    const rule = { id: "r", match: "all" as const, tests: [{ about: "a", is: "is" as const, value: "false" }], goTo: "other" }
    expect(sayRule(content, rule)).toBe("When answer 1 is “No”, go to the ending “Other”.")
  })

  it("gives each form a link of its own", () => {
    expect(freeSlug("Open day", ["open-day", "open-day-2"])).toBe("open-day-3")
    expect(freeSlug("???", [])).toBe("form")
  })

  it("opens on its first day", () => {
    const soon = { live: emptyContent(), answers: 3, settings: { ...START_SETTINGS, opensAt: "2026-05-02", closesAt: "2026-05-03" } }
    expect([stateOf(soon, "2026-05-01"), stateOf(soon, "2026-05-02"), stateOf(soon, "2026-05-04")]).toEqual(["soon", "live", "closed"])
    expect(stateOf({ ...soon, settings: { ...soon.settings, closed: true } }, "2026-05-01")).toBe("closed")
  })

  it("puts a name in the code of a site without letting it out", () => {
    const code = embedCode("popup", { link: "https://example.com/to/a", name: '"><script>', height: 600, button: "<b>Go</b>", color: "#2f2631" })
    expect(code).not.toContain("<script>")
    expect(code).not.toContain("<b>")
    expect(code).toContain("showModal()")
  })
})

describe("a form that changed after people answered", () => {
  const options = [{ id: "o1", label: "A shop" }, { id: "o2", label: "A gift" }]
  const values: FormAnswer["values"][] = [{ a: true }, { a: 4 }, { a: "words" }, { a: ["o1"] }, { a: { first: "Ada" } }, { a: { r1: "o1" } }, { a: [{ name: "x.pdf", size: 1 }] as never }]

  it("still sums up, and leaves out what does not fit", () => {
    for (const kind of ["choice", "rank", "grid", "yesno", "scale", "contact", "file", "text", "date"] as const) {
      const question = ask("a", { ...makeQuestion(kind), id: "a", ...(["choice", "rank", "grid"].includes(kind) && { options }), ...(kind === "grid" && { rows: [{ id: "r1", label: "Row" }] }) })
      const answers = values.map((one) => answer(one))
      expect(summarize(question, answers).answered, kind).toBe(values.filter((one) => fits(question, one.a)).length)
      expect(summarize(question, answers).answered, kind).toBe(1)
    }
  })

  it("says when a rule waits for an answer that is gone", () => {
    const rule = (value: string) => ({ rules: [{ id: "r", match: "all" as const, tests: [{ about: "a", is: "is" as const, value }], goTo: "other" }] })
    const issues = (value: string, kind: FormQuestion["kind"] = "choice") => issuesIn(form([ask("a", { kind, options, ...rule(value) })]))
    expect(issues("o2")).toEqual([])
    expect(issues("o3")).toHaveLength(1)
    expect(issues("o2", "yesno")).toHaveLength(1)
  })

  it("takes the name of a question out of the welcome and the endings too", () => {
    const left = without(form([ask("a"), ask("b")], { welcome: { title: "Hi {{a}}", button: "Start" }, endings: [{ id: "end", title: "Thank you {{a}}", text: "{{a}} and {{b}}" }] }), "a")
    expect(left.welcome?.title).toBe("Hi ")
    expect(left.endings[0]).toMatchObject({ title: "Thank you ", text: " and {{b}}" })
  })
})

it("mixes the choices into every order", () => {
  const question = ask("a", { shuffle: true, options: ["o1", "o2", "o3", "o4"].map((id) => ({ id, label: id })) })
  const orders = new Map<string, number>()
  for (let seed = 0; seed < 4800; seed++) {
    const order = optionsOf(question, seed).map((one) => one.id).join()
    orders.set(order, (orders.get(order) ?? 0) + 1)
  }
  expect(orders.size).toBe(24)
  expect(Math.max(...orders.values())).toBeLessThan(400)
})

it("undoes only the change that was not saved", () => {
  const before = { notify: true, closesAt: undefined as string | undefined, list: [{ id: "1", on: true }, { id: "2", on: true }] }
  const after = { ...before, notify: false, list: [{ id: "1", on: false }, { id: "3", on: true }] }
  const now = { ...after, closesAt: "2027-01-01", list: [...after.list, { id: "4", on: true }] }
  expect(takeBack(now, before, after)).toEqual({ notify: true, closesAt: "2027-01-01", list: [{ id: "1", on: true }, { id: "4", on: true }, { id: "2", on: true }] })
})

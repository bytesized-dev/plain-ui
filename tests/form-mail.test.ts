import { describe, expect, it } from "vitest"

import { mailHtml, mailOf, mailPlain, readAddresses, safeLink, startMail, withoutLost } from "@/lib/form-mail"
import { addressOf, emptyContent, type FormContent, type FormMail } from "@/lib/form-model"
import { FORM_LANGUAGES, FORM_WORDS, lostIn, wordsFor, yesNoKeys } from "@/lib/form-words"

const content: FormContent = {
  ...emptyContent(),
  questions: [
    { id: "who", kind: "contact", title: "Who are you?", parts: ["first", "email"] },
    { id: "work", kind: "email", title: "Your work email" },
    { id: "why", kind: "long", title: "Why, {{who}}?" },
    { id: "ok", kind: "yesno", title: "All good?" },
  ],
}
const answer = { values: { who: { first: "Ada", email: "ada@example.com" }, work: "ada@work.example.com", why: "<b>Clay</b> & \"glaze\"", ok: true }, hidden: {} }
const about = { content, name: "Open day", by: "Fernhill", owner: "jo@example.com" }
const mail = (change: Partial<FormMail>): FormMail => ({ ...startMail("thanks", "en"), ...change })

describe("the emails of a form", () => {
  it("goes to the first address, or to the question that was picked", () => {
    expect(mailOf({ kind: "thanks", ...about, answer })!.to).toEqual(["ada@example.com"])
    expect(mailOf({ kind: "thanks", ...about, answer, mail: mail({ to: "work" }) })!.to).toEqual(["ada@work.example.com"])
    expect(addressOf(content, { work: "not an address" })).toBeUndefined()
  })
  it("sends nothing to nobody", () => {
    expect(mailOf({ kind: "thanks", ...about, answer: { values: {}, hidden: {} } })).toBeNull()
    expect(mailOf({ kind: "news", ...about, answer: { values: {}, hidden: {} } })!.to).toEqual(["jo@example.com"])
    expect(mailOf({ kind: "news", ...about, answer, mail: mail({ to: "a@b.co, nobody; c@d.co a@b.co" }) })!.to).toEqual(["a@b.co", "c@d.co"])
  })
  it("answers go to the owner, or to the person your own email is about", () => {
    expect(mailOf({ kind: "thanks", ...about, answer })!.replyTo).toBe("jo@example.com")
    expect(mailOf({ kind: "news", ...about, answer })!.replyTo).toBe("ada@example.com")
    expect(mailOf({ kind: "news", ...about, answer, mail: mail({ replyTo: "team@example.com" }) })!.replyTo).toBe("team@example.com")
  })
  it("puts answers and the name of the form in the words, on one line in the subject", () => {
    const ready = mailOf({ kind: "thanks", ...about, answer, mail: mail({ subject: "Hi {{who}},\r\nBcc: all@example.com {form}", text: "" }) })!
    expect(ready.subject).toBe("Hi Ada, Bcc: all@example.com Open day")
    expect(ready.text).toBe(wordsFor("en").mailText)
    expect(ready.rows.map((row) => row.title)).toEqual(["Who are you?", "Your work email", "Why, Ada?", "All good?"])
    expect(mailOf({ kind: "thanks", ...about, answer, mail: mail({ answers: false }) })!.rows).toEqual([])
  })
  it("never reads what people wrote as code", () => {
    const html = mailHtml(mailOf({ kind: "thanks", ...about, answer, mail: mail({ text: "One\n\nTwo {{why}}", button: { label: "<i>", link: 'example.com/"><script>' } }) })!)
    expect(html).not.toMatch(/<b>|<i>|<script/)
    expect(html).toContain("&#60;b&#62;Clay")
    expect(html.match(/<p /g)).toHaveLength(2)
  })
  it("leaves out a button without a safe link", () => {
    expect(["example.com/a", "http://example.com", "mailto:jo@example.com", "javascript:alert(1)", "data:text/html,x", "nowhere", ""].map((one) => !!safeLink(one))).toEqual([true, true, true, false, false, false, false])
    expect(mailOf({ kind: "thanks", ...about, answer, mail: mail({ button: { label: "Go", link: "javascript:alert(1)" } }) })!.button).toBeUndefined()
  })
  it("shows where answers go before there are any", () => {
    const ready = mailOf({ kind: "thanks", ...about, mail: mail({ subject: "Hi {{who}}" }) })!
    expect([ready.subject, ready.rows[2]]).toEqual(["Hi [answer 1]", { title: "Why, [answer 1]?", value: "[answer 3]" }])
    expect(mailPlain(ready)).toContain("Who are you?\n[answer 1]")
  })
  it("keeps going when an address is half typed or its question is gone", () => {
    expect(mailOf({ kind: "news", ...about, answer, mail: mail({ to: "team@example" }) })!.to).toEqual(["jo@example.com"])
    expect(mailOf({ kind: "thanks", ...about, answer, mail: mail({ to: "gone" }) })!.to).toEqual(["ada@example.com"])
    expect(withoutLost("Hi {{who}} {{gone}}!", content)).toBe("Hi {{who}}!")
  })
  it("says what was paid, and yes in your words", () => {
    const paying: FormContent = { ...content, words: { yes: "I am in" }, questions: [{ id: "pay", kind: "payment", title: "Deposit", price: 5500 }, content.questions[3]] }
    const ready = mailOf({ ...about, kind: "news", content: paying, answer: { values: { pay: { id: "r", amount: "4000", currency: "USD", last4: "4242" }, ok: true }, hidden: {} } })!
    expect(ready.rows.map((row) => row.value)).toEqual(["$40.00", "I am in"])
  })
  it("tells the addresses from the rest", () => expect(readAddresses(" a@b.co,,x  a@b.co")).toEqual({ good: ["a@b.co"], bad: ["x"] }))
})

describe("your own words", () => {
  it("take the place of ours, and an empty one does not", () => {
    const words = wordsFor("es", { next: "Venga", send: " ", nothing: "x" })
    expect([words.next, words.send, "nothing" in words]).toEqual(["Venga", "Enviar", false])
  })
  it("give yes and no a key each", () => {
    expect([yesNoKeys({ yes: "Sí", no: "No" }), yesNoKeys({ yes: "Sure", no: "Sorry" }), yesNoKeys({ yes: "👍 yes", no: "No" })]).toEqual([["S", "N"], ["A", "B"], ["A", "B"]])
  })
  it("can be written for every word there is, once", () => {
    const listed = FORM_WORDS.flatMap((group) => group.words)
    expect(listed.toSorted()).toEqual(Object.keys(wordsFor("en")).filter((key) => !["locale", "language", "mailSubject", "mailText"].includes(key)).toSorted())
  })
  it("keep their places in every language", () => {
    expect(lostIn("payNow", "Pay", "en")).toEqual(["{n}"])
    for (const { value } of FORM_LANGUAGES) for (const { words } of FORM_WORDS) for (const word of words) expect(lostIn(word, wordsFor(value)[word], "en"), `${value} ${word}`).toEqual([])
  })
})

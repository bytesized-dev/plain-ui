import { describe, expect, it } from "vitest"

import { changePerson, contactsFile, eventsOf, findContacts, guessColumns, hasAddress, mergePerson, personIn, readPeople, readRows, type FormContact } from "@/lib/form-contacts"
import { emptyContent, START_SETTINGS, type FormContent, type FormRecord } from "@/lib/form-model"

const ada: FormContact = { id: "a", email: "ada@example.com", name: "Ada", phone: "", company: "Kiln", groups: ["g"], fields: { size: "41" }, note: "", addedAt: "2026-01-02T10:00:00Z", from: "form" }
const content: FormContent = { ...emptyContent(), questions: [{ id: "who", kind: "contact", title: "Who?", parts: ["first", "last", "email", "company"] }, { id: "call", kind: "phone", title: "Phone?" }] }

describe("a person", () => {
  it("comes from an answer with an address", () => {
    expect(personIn(content, { who: { first: "Ada", last: "Costa", email: "Ada@Example.com", company: "Kiln" }, call: "+351 912" })).toEqual({ email: "ada@example.com", name: "Ada Costa", phone: "+351 912", company: "Kiln", fields: {} })
    expect(personIn(content, { who: { first: "Ada" } })).toBeUndefined()
    /* The friend they bring is someone else. */
    const two: FormContent = { ...content, questions: [{ id: "mine", kind: "email", title: "Yours?" }, ...content.questions] }
    expect(personIn(two, { mine: "ada@example.com", who: { first: "Bo", email: "bo@example.net", company: "Oven" } })).toMatchObject({ email: "ada@example.com", name: "", company: "" })
  })
  it("keeps what is known, unless the new one wins", () => {
    const next = { email: ada.email, name: "Ada Costa", phone: "1", company: "", fields: { size: "42", born: "1990" } }
    expect(mergePerson(ada, next)).toMatchObject({ name: "Ada", phone: "1", company: "Kiln", fields: { size: "41", born: "1990" } })
    expect(mergePerson(ada, next, true)).toMatchObject({ name: "Ada Costa", company: "Kiln", fields: { size: "42" } })
  })
  it("keeps the old address, so what they said then stays theirs", () => {
    const moved = changePerson(ada, { ...ada, email: "ada@new.example" })
    expect(moved.before).toEqual(["ada@example.com"])
    expect(hasAddress(moved, "ADA@example.com")).toBe(true)
    expect(changePerson(moved, ada).before).toEqual(["ada@new.example"])
  })
  it("has every answer, invite and email, the newest first, but no spam", () => {
    const form = { id: "f", draft: content, settings: START_SETTINGS, invites: [{ id: "i", email: "ADA@example.com", sentAt: "2026-01-01T00:00:00Z" }] } as unknown as FormRecord
    const answer = { formId: "f", startedAt: "2026-01-02T00:00:00Z", values: { who: { email: "ada@example.com" } }, hidden: {}, score: 0, device: "phone" as const }
    const mail = { id: "m", formId: "f", to: "ada@example.com", subject: "Thanks", at: "2026-01-04T00:00:00Z" }
    const events = eventsOf(ada, { forms: [form], answers: [{ ...answer, id: "1", finishedAt: "2026-01-03T00:00:00Z" }, { ...answer, id: "2" }, { ...answer, id: "3", spam: true }, { ...answer, id: "4", values: { who: { email: "bo@example.com" } } }], mails: [{ ...mail, kind: "thanks", state: "failed", why: "Full." }, { ...mail, id: "n", kind: "news", state: "sent" }] })
    expect(events.map((one) => [one.kind, one.id])).toEqual([["mail", "m"], ["answer", "1"], ["started", "2"], ["invite", "i"]])
    expect(events[0].failed).toBe("Full.")
  })
})

describe("a file of people", () => {
  it("is read with commas, semicolons or tabs, and quotes", () => {
    expect(readRows('\uFEFFname,mail\r\n"Costa, ""Ada""",ada@example.com\r\n\r\n')).toEqual([["name", "mail"], ['Costa, "Ada"', "ada@example.com"]])
    expect(readRows("a;b,c\n1;2")).toEqual([["a", "b,c"], ["1", "2"]])
    expect(readRows("a\tb\n\t2")).toEqual([["a", "b"], ["", "2"]])
    expect(readRows('"two\nlines",x')).toEqual([["two\nlines", "x"]])
    expect(readRows("\nemail,name\na,b")).toEqual([["email", "name"], ["a", "b"]])
    expect(readRows(" \n ")).toEqual([])
  })
  it("has its columns guessed, each once", () => {
    expect(guessColumns([["Full name", "E-mail", "Mail", "size", "?"]], [{ id: "s", name: "Size", kind: "text" }])).toEqual(["name", "email", "", "s", ""])
    expect(guessColumns([["Ada", "ada@example.com"]])).toEqual(["", "email"])
    expect(guessColumns([["Who", "Where"], ["Ada", "ada@example.com"]])).toEqual(["", "email"])
  })
  it("leaves out rows without an address and counts one that comes twice", () => {
    const rows = [["name", "mail", "size"], ["Ada", "ADA@example.com", "41"], ["No one", "", ""], ["Ada C", "ada@example.com", ""]]
    expect(readPeople(rows, ["name", "email", "s"])).toEqual({ people: [{ email: "ada@example.com", name: "Ada C", phone: "", company: "", fields: { s: "41" } }], bad: [{ row: 3, text: "No one" }], twice: 1 })
    expect(readPeople(rows.slice(1), ["name", "email"], false).bad).toEqual([{ row: 2, text: "No one" }])
  })
  it("goes out safe for a spreadsheet", () => {
    const file = contactsFile([{ ...ada, name: "=1+1", company: 'Kiln, "Co"', phone: "+351 912" }], [{ id: "g", name: "Regulars" }], [{ id: "size", name: "Size", kind: "text" }])
    expect(file).toBe('Email,Name,Phone,Company,Groups,Size,Added\nada@example.com,\'=1+1,+351 912,"Kiln, ""Co""",Regulars,41,2026-01-02')
  })
})

describe("a list of people", () => {
  const bo: FormContact = { ...ada, id: "b", email: "bo@example.com", name: "", groups: [], addedAt: "2026-02-02T10:00:00Z", lastAt: "2026-02-03T10:00:00Z", fields: {} }
  const ids = (more: Parameters<typeof findContacts>[1]) => findContacts([ada, bo], more).map((one) => one.id)
  it("is searched, narrowed and put in order", () => {
    expect(ids({})).toEqual(["b", "a"])
    expect(ids({ order: "name" })).toEqual(["a", "b"])
    expect(ids({ order: "last" })).toEqual(["b", "a"])
    expect(ids({ text: "kiln ADA" })).toEqual(["a"])
    expect(ids({ text: "41" })).toEqual(["a"])
    expect(ids({ group: "g" })).toEqual(["a"])
  })
})

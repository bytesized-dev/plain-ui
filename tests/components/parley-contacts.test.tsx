import { beforeEach, describe, expect, it, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"
import type { FormContact } from "@/lib/form-contacts"

describe("contacts, in the sample server", () => {
  const byEmail = async (email: string) => (await sampleApi.loadContacts()).contacts.find((one) => one.email === email)
  const person = { email: "new@example.com", name: "New One", phone: "", company: "", fields: {} }

  beforeEach(async () => {
    /* The sample server waits, to feel like one that is far away. Not here. */
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    sessionStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => void vi.unstubAllGlobals()
  })

  it("makes one from an answer, and only one", async () => {
    const spring = (await sampleApi.load())!.forms.find((form) => form.id === "spring")!
    await sampleApi.saveForm({ ...spring, settings: { ...spring.settings, limit: undefined } })
    const whole = (await sampleApi.loadAnswers("spring")).find((one) => one.finishedAt && !one.spam)!.values
    const asked = spring.live!.questions.find((one) => one.kind === "email" || one.kind === "contact")!
    const values = { ...whole, [asked.id]: asked.kind === "email" ? "Kim@Example.org" : { first: "Kim", last: "Park", email: "Kim@Example.org", phone: "+351 912 345 678", company: "Kiln" } }
    for (const id of ["a1", "a2"]) expect(await sampleApi.sendAnswer({ id, formId: "spring", startedAt: new Date().toISOString(), values, hidden: {} })).toBeUndefined()
    const { contacts } = await sampleApi.loadContacts()
    const kim = contacts.filter((one) => one.email === "kim@example.org")
    expect(kim).toHaveLength(1)
    expect(JSON.stringify(kim)).not.toContain("undefined")
    expect(kim[0]).toMatchObject({ from: "form", lastAt: expect.any(String) })
    const events = await sampleApi.loadPerson(kim[0].id)
    expect(events.filter((one) => one.kind === "answer")).toHaveLength(2)
    expect(events.some((one) => one.kind === "mail")).toBe(true)
  })

  it("brings a file in twice without making anyone twice", async () => {
    const there = (await sampleApi.loadContacts()).contacts[0]
    const people = [person, { ...person, email: there.email, name: "Other" }]
    expect(await sampleApi.importContacts(people, { group: "news", over: false })).toEqual({ added: 1, changed: 1 })
    expect((await byEmail(there.email))!.name).toBe(there.name || "Other")
    expect(await sampleApi.importContacts(people, { over: true })).toEqual({ added: 0, changed: 2 })
    expect(await byEmail(there.email)).toMatchObject({ name: "Other", groups: expect.arrayContaining(["news"]) })
    expect(await byEmail(person.email)).toMatchObject({ from: "file", groups: ["news"] })
  })

  it("refuses an address someone has, and sends nothing to who asked for quiet", async () => {
    const [one, two] = (await sampleApi.loadContacts()).contacts
    expect(await sampleApi.saveContact({ ...one, email: two.email })).toHaveProperty("error")
    await sampleApi.saveContact({ ...one, quiet: true } as FormContact)
    expect(await sampleApi.sendInvites("spring", [one.email], "")).toHaveProperty("error")
    expect(await sampleApi.sendInvites("spring", [one.email, "bo@example.net"], "")).toHaveLength(1)
  })

  it("forgets a group and a field everywhere, and keeps the people", async () => {
    const before = await sampleApi.loadContacts()
    await sampleApi.deleteContactGroup("news")
    await sampleApi.deleteContactField("since")
    const after = await sampleApi.loadContacts()
    expect(after.contacts).toHaveLength(before.contacts.length)
    expect(after.contacts.some((one) => one.groups.includes("news") || "since" in one.fields)).toBe(false)
  })
})

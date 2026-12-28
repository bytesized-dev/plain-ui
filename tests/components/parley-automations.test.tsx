import { beforeEach, describe, expect, it, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"
import { automationIssues, type FormAutomation, type FormAutomationStep } from "@/lib/form-automation"

const DAY = 86_400_000

describe("automations, in the sample server", () => {
  const make = async (start: FormAutomation["start"], steps: FormAutomationStep[], id = "mine") => sampleApi.saveAutomation({ id, name: "Mine", on: true, updatedAt: "", start, steps, started: 0, going: 0 })
  const mail: FormAutomationStep = { id: "m", kind: "mail", subject: "Hi", text: "Hi" }
  const wait: FormAutomationStep = { id: "w", kind: "wait", amount: 1, unit: "days" }
  const into = (groupId: string): FormAutomationStep => ({ id: "g", kind: "group", groupId, on: true })

  beforeEach(async () => {
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    sessionStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => {
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    }
  })
  const later = (days: number) => {
    const now = Date.now()
    vi.spyOn(Date, "now").mockReturnValue(now + days * DAY)
  }

  it("starts for someone who finishes the form, once, and shows on the person", async () => {
    await make({ kind: "answer", formId: "spring" }, [mail, wait, into("news")])
    const spring = (await sampleApi.load())!.forms.find((one) => one.id === "spring")!
    await sampleApi.saveForm({ ...spring, settings: { ...spring.settings, limit: undefined } })
    const asked = spring.live!.questions.find((one) => one.kind === "email" || one.kind === "contact")!
    const whole = (await sampleApi.loadAnswers("spring")).find((one) => one.finishedAt && !one.spam)!.values
    const values = { ...whole, [asked.id]: asked.kind === "email" ? "kim@example.org" : { first: "Kim", last: "Park", email: "kim@example.org", phone: "+351 912 345 678", company: "Kiln" } }
    for (const id of ["a1", "a2"]) expect(await sampleApi.sendAnswer({ id, formId: "spring", startedAt: new Date().toISOString(), values, hidden: {} })).toBeUndefined()
    const [run, ...more] = await sampleApi.loadRuns("mine")
    expect(more).toEqual([])
    expect(run).toMatchObject({ state: "going", next: "w", answerId: "a1" })
    expect((await sampleApi.loadPerson(run.contactId)).find((one) => one.automationId === "mine")?.subject).toBe("Hi")
    later(2)
    expect((await sampleApi.loadAutomations()).find((one) => one.id === "mine")).toMatchObject({ started: 1, going: 0 })
    expect((await sampleApi.loadContacts()).contacts.find((one) => one.id === run.contactId)!.groups).toContain("news")
  })

  it("starts for who joins a group, and two that feed each other come to an end", async () => {
    await make({ kind: "group", groupId: "news" }, [into("shops")], "one")
    await make({ kind: "group", groupId: "shops" }, [into("news")], "two")
    const { id } = (await sampleApi.loadContacts()).contacts.find((one) => !one.groups.length)!
    await sampleApi.groupContacts([id], "news", true)
    expect(await sampleApi.loadRuns("one")).toMatchObject([{ contactId: id, state: "done" }])
    expect(await sampleApi.loadRuns("two")).toHaveLength(1)
    /* Being put in again is not joining. */
    await sampleApi.groupContacts([id], "news", true)
    expect(await sampleApi.loadRuns("one")).toHaveLength(1)
  })

  it("has samples that can run", async () => {
    const { forms } = (await sampleApi.load())!
    const { groups } = await sampleApi.loadContacts()
    for (const one of await sampleApi.loadAutomations()) expect([one.name, automationIssues(one, forms, groups)]).toEqual([one.name, []])
  })

  it("starts for a group picked on the person, and takes them out again when it says so", async () => {
    await make({ kind: "group", groupId: "news" }, [into("shops"), { id: "o", kind: "group", groupId: "shops", on: false }])
    const person = (await sampleApi.loadContacts()).contacts.find((one) => !one.groups.length)!
    await sampleApi.saveContact({ ...person, groups: ["news"] })
    expect(await sampleApi.loadRuns("mine")).toHaveLength(1)
    expect((await sampleApi.loadContacts()).contacts.find((one) => one.id === person.id)!.groups).toEqual(["news"])
  })

  it("does nothing while it is off or not finished, and changes nothing in a try", async () => {
    await make({ kind: "group", groupId: "news" }, [])
    const { id, email } = (await sampleApi.loadContacts()).contacts.find((one) => !one.groups.length && !one.quiet)!
    expect(await sampleApi.startRuns("mine", [id])).toHaveProperty("error")
    await make({ kind: "group", groupId: "news" }, [wait, mail, into("news")])
    expect(await sampleApi.tryAutomation("mine", id)).toMatchObject({ state: "done", log: [{ kind: "wait" }, { kind: "mail" }, { kind: "group" }] })
    expect(await sampleApi.loadRuns("mine")).toEqual([])
    expect((await sampleApi.loadContacts()).contacts.find((one) => one.email === email)!.groups).toEqual([])
    expect(await sampleApi.startRuns("mine", [id])).toEqual({ started: 1 })
    expect(await sampleApi.startRuns("mine", [id])).toHaveProperty("error")
    const [run] = await sampleApi.loadRuns("mine")
    await sampleApi.stopRun(run.id)
    later(2)
    expect((await sampleApi.loadRuns("mine"))[0]).toMatchObject({ state: "out" })
  })

  it("says so when an email did not arrive", async () => {
    await sampleApi.saveContact({ id: "bad", email: "fail@example.com", name: "", phone: "", company: "", note: "", groups: [], fields: {}, from: "hand", addedAt: new Date().toISOString() })
    await make({ kind: "group", groupId: "news" }, [mail])
    await sampleApi.startRuns("mine", ["bad"])
    const [run] = await sampleApi.loadRuns("mine")
    expect(run.log[0].why).toBeTruthy()
    expect(run.log[0].mail).toBeUndefined()
  })
})

import { beforeEach, describe, expect, it, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"
import type { FormRecord, FormSettings, FormValues } from "@/lib/form-model"

describe("who can answer, in the sample server", () => {
  const change = async (settings: Partial<FormSettings>, more: Partial<FormRecord> = {}) => {
    const spring = (await sampleApi.load())!.forms.find((form) => form.id === "spring")!
    await sampleApi.saveForm({ ...spring, ...more, settings: { ...spring.settings, limit: undefined, ...settings } })
    return spring
  }
  const send = (id: string, email: string, form: FormRecord) => {
    const question = form.live!.questions.find((one) => one.kind === "email" || one.kind === "contact")!
    const values = { ...whole, [question.id]: question.kind === "email" ? email : { first: "Ada", last: "Costa", email, phone: "+351 912 345 678", company: "Kiln" } }
    return sampleApi.sendAnswer({ id, formId: "spring", startedAt: new Date().toISOString(), values, hidden: {}, source: "newsletter" })
  }
  /* A whole answer that is there already. */
  let whole: FormValues

  beforeEach(async () => {
    /* The sample server waits, to feel like one that is far away. Not here. */
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    sessionStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    whole = (await sampleApi.loadAnswers("spring")).find((one) => one.finishedAt && !one.spam)!.values
    return () => void vi.unstubAllGlobals()
  })

  it("keeps the questions behind the password", async () => {
    await change({ password: "kiln-1" })
    const shut = await sampleApi.openForm("spring-class")
    expect(shut).toMatchObject({ state: "locked", wrong: false })
    expect(JSON.stringify(shut)).not.toContain("kiln-1")
    expect(shut).not.toHaveProperty("content")
    expect(await sampleApi.openForm("spring-class", { password: "kiln-2" })).toMatchObject({ state: "locked", wrong: true })
    expect(await sampleApi.openForm("spring-class", { password: "kiln-1" })).toMatchObject({ state: "open" })
    expect(await sampleApi.openForm("spring-class")).toMatchObject({ state: "open" })
    await change({ password: "kiln-3" })
    expect(await sampleApi.openForm("spring-class")).toMatchObject({ state: "locked" })
  })

  it("takes one answer for each email address, and counts the link", async () => {
    const form = await change({ once: "email" })
    expect(await send("one", "new@example.com", form)).toBeUndefined()
    expect(await send("two", "NEW@example.com", form)).toMatchObject({ error: expect.stringContaining("email address") })
    expect(await send("one", "new@example.com", form)).toBeUndefined()
    const after = (await sampleApi.load())!.forms.find((one) => one.id === "spring")!
    expect(after.sources!.find((one) => one.key === "newsletter")!.answers).toBe(form.sources!.find((one) => one.key === "newsletter")!.answers + 1)
    expect((await sampleApi.loadAnswers("spring")).find((one) => one.id === "one")!.source).toBe("newsletter")
    const newsletter = async () => (await sampleApi.load())!.forms.find((one) => one.id === "spring")!.sources![0].answers
    await sampleApi.changeAnswers("spring", ["one"], { spam: true })
    expect(await newsletter()).toBe(form.sources![0].answers)
    await sampleApi.changeAnswers("spring", ["one"], { spam: false })
    await sampleApi.deleteAnswers("spring", ["one"])
    expect(await newsletter()).toBe(form.sources![0].answers)
  })

  it("takes one answer from each browser", async () => {
    const form = await change({ once: "browser" })
    expect(await sampleApi.openForm("spring-class")).toMatchObject({ state: "open" })
    expect(await send("one", "new@example.com", form)).toBeUndefined()
    expect(await sampleApi.openForm("spring-class")).toMatchObject({ state: "said" })
    expect(await send("two", "other@example.com", form)).toHaveProperty("error")
  })

  it("keeps the counts of the server when a form is saved", async () => {
    await sampleApi.openForm("spring-class", { source: "shop-door" })
    const form = await change({}, { sources: [{ id: "s2", name: "Door", key: "shop-door", views: 0, answers: 0 }] })
    const after = (await sampleApi.load())!.forms.find((one) => one.id === "spring")!
    expect(after.sources).toEqual([{ ...form.sources!.find((one) => one.id === "s2")!, name: "Door" }])
  })

  it("puts forms back on the usual address when theirs is removed", async () => {
    const added = await sampleApi.addAddress("forms.kiln.example")
    if ("error" in added) throw new Error(added.error)
    expect(await sampleApi.addAddress("forms.kiln.example")).toHaveProperty("error")
    expect(await sampleApi.checkAddress(added.id)).toMatchObject({ ready: false })
    expect(await sampleApi.checkAddress(added.id)).toMatchObject({ ready: true })
    await change({ address: added.id })
    await sampleApi.deleteAddress(added.id)
    expect((await sampleApi.load())!.forms.find((one) => one.id === "spring")!.settings.address).toBeUndefined()
  })
})

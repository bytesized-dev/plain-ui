import { beforeEach, describe, expect, it, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"

describe("the bin, in the sample server", () => {
  beforeEach(async () => {
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => void vi.unstubAllGlobals()
  })
  const data = async () => (await sampleApi.load())!

  it("keeps a form with its answers, and nobody can open it", async () => {
    const before = (await sampleApi.loadAnswers("workshop")).length
    const { slug } = (await data()).forms.find((one) => one.id === "workshop")!
    await sampleApi.deleteForms(["workshop"])
    expect(await sampleApi.openForm(slug)).toBeNull()
    expect((await sampleApi.loadLatest({}, 500)).answers.some((one) => one.formId === "workshop")).toBe(false)
    expect((await sampleApi.loadPulse(30)).forms.some((one) => one.id === "workshop")).toBe(false)
    expect((await sampleApi.loadBin()).map((one) => one.form.id)).toEqual(["workshop"])
    await sampleApi.restoreForms(["workshop"])
    expect(await sampleApi.loadBin()).toEqual([])
    expect(await sampleApi.loadAnswers("workshop")).toHaveLength(before)
  })
  it("gives a form another link and another space when its own are gone", async () => {
    const { forms, spaces } = await data()
    const form = forms.find((one) => one.id === "spring")!
    await sampleApi.deleteForms(["spring"])
    await sampleApi.setSlug("rules", form.slug)
    await sampleApi.deleteSpace(form.spaceId)
    const back = await sampleApi.restoreForms(["spring"])
    expect(back).toMatchObject([{ id: "spring", spaceId: spaces.find((one) => one.id !== form.spaceId)!.id }])
    expect((back as typeof forms)[0].slug).not.toBe(form.slug)
  })
  it("deletes for good only what is in the bin", async () => {
    await sampleApi.deleteForms(["workshop"])
    await sampleApi.emptyBin(["workshop", "spring"])
    expect(await sampleApi.restoreForms(["workshop"])).toHaveProperty("error")
    expect(await sampleApi.loadAnswers("workshop")).toEqual([])
    expect((await sampleApi.loadAnswers("spring")).length).toBeGreaterThan(0)
  })
  it("empties itself after thirty days", async () => {
    await sampleApi.deleteForms(["workshop"])
    const kept = JSON.parse(localStorage.getItem("parley-sample")!)
    kept.bin[0].deletedAt = new Date(Date.now() - 31 * 86_400_000).toISOString()
    localStorage.setItem("parley-sample", JSON.stringify(kept))
    expect(await sampleApi.loadBin()).toEqual([])
    expect(await sampleApi.loadAnswers("workshop")).toEqual([])
  })
  it("finds people and what they said", async () => {
    const { answers } = await sampleApi.find("glaze")
    expect(answers.length).toBeGreaterThan(0)
    const [someone] = (await sampleApi.loadContacts()).contacts
    expect((await sampleApi.find(someone.email)).people).toContainEqual(someone)
  })
})

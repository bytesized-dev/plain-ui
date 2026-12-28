import { beforeEach, describe, expect, it, vi } from "vitest"

import { landingChanged, landingLive } from "@/lib/form-landing"
import { landingItem } from "@/components/parley/app/landings"
import { sampleApi } from "@/components/parley/app/sample-api"
import { createStore } from "@/components/parley/app/store"

describe("pages around a form, in the sample server", () => {
  beforeEach(async () => {
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => void vi.unstubAllGlobals()
  })
  const page = async (id = "page-spring") => (await sampleApi.load())!.landings!.find((one) => one.id === id)!
  const today = async (id?: string) => (await page(id)).days.at(-1)!

  it("counts a visit, and an answer for the page it came by", async () => {
    const before = await today("page-workshop")
    const open = (await sampleApi.openLanding("how-was-it"))!
    expect(open).toMatchObject({ source: "page-workshop", form: { name: "After the workshop" } })
    const { values, formId } = (await sampleApi.loadAnswers("workshop")).find((one) => one.finishedAt && !one.spam)!
    expect(await sampleApi.sendAnswer({ id: "new", formId, startedAt: new Date().toISOString(), values, hidden: {}, source: open.source })).toBeUndefined()
    const now = await page("page-workshop")
    const sum = now.days.at(-1)!
    expect([sum.views, sum.answers]).toEqual(sum.date === before.date ? [before.views + 1, before.answers + 1] : [1, 1])
  })

  it("keeps a draft to itself, and shows people only what was published", async () => {
    expect(await sampleApi.openLanding("lessons-for-one")).toBeNull()
    const lesson = await page("page-lesson")
    await sampleApi.saveLanding({ ...lesson, live: landingLive(lesson) })
    expect(await sampleApi.openLanding("lessons-for-one")).toBeNull()
    expect(await sampleApi.publishLanding("page-lesson", true)).toHaveProperty("live")
    await sampleApi.saveLanding({ ...lesson, draft: { sections: [] } })
    expect((await sampleApi.openLanding("lessons-for-one"))!.content).toEqual(lesson.draft)
    expect(await sampleApi.publishLanding("page-lesson", true)).toHaveProperty("error")
    await sampleApi.publishLanding("page-lesson", false)
    expect(await sampleApi.openLanding("lessons-for-one")).toBeNull()
  })

  it("shows people another form only once the page is published again", async () => {
    const spring = await page()
    await sampleApi.saveLanding({ ...spring, formId: "lesson" })
    expect((await sampleApi.openLanding("spring"))!.form.name).toBe("Spring class sign-up")
    expect(landingChanged(await page())).toBe(true)
    await sampleApi.publishLanding("page-spring", true)
    expect((await sampleApi.openLanding("spring"))!.form.name).toBe("Private lesson")
    expect(landingChanged(await page())).toBe(false)
  })

  it("never tells people the name that the team gave it", async () => {
    await sampleApi.saveLanding({ ...(await page()), name: "Raise the price" })
    expect((await sampleApi.openLanding("spring"))!.title).toBe("Learn to throw a bowl this spring")
  })

  it("takes an answer that is not real off its page, and puts it back", async () => {
    const { values, formId } = (await sampleApi.loadAnswers("workshop")).find((one) => one.finishedAt && !one.spam)!
    await sampleApi.sendAnswer({ id: "new", formId, startedAt: new Date().toISOString(), values, hidden: {}, source: "page-workshop" })
    const { answers } = await today("page-workshop")
    await sampleApi.changeAnswers("workshop", ["new"], { spam: true })
    expect((await today("page-workshop")).answers).toBe(answers - 1)
    await sampleApi.changeAnswers("workshop", ["new"], { spam: false })
    expect((await today("page-workshop")).answers).toBe(answers)
    await sampleApi.deleteAnswers("workshop", ["new"])
    expect((await today("page-workshop")).answers).toBe(answers - 1)
  })

  it("saves the last change after all when it was not deleted", async () => {
    const store = createStore({ ...sampleApi, saveLanding: sampleApi.saveLanding, load: sampleApi.load, deleteLanding: () => Promise.reject(new Error("offline")) } as typeof sampleApi)
    await store.load()
    store.changeLanding("page-spring", { name: "Typed just now" })
    expect(await store.deleteLanding("page-spring")).toHaveProperty("error")
    await vi.waitFor(async () => expect((await page()).name).toBe("Typed just now"))
  })

  it("closes with its form", async () => {
    await sampleApi.deleteForms(["spring"])
    expect(await sampleApi.openLanding("spring")).toBeNull()
    expect(await sampleApi.publishLanding("page-spring", true)).toEqual({ error: "Its form is gone. Pick another one." })
  })

  it("gives a page a link of its own", async () => {
    expect(await sampleApi.setLandingSlug("page-lesson", "spring")).toHaveProperty("error")
    const store = createStore(sampleApi)
    await store.load()
    const made = await store.copyLanding("page-spring")
    if ("error" in made) throw new Error(made.error)
    expect(made.slug).not.toBe("spring")
    expect(made.live).toBeUndefined()
    expect(landingItem(store.get().data!, made)).toMatchObject({ state: "draft", views: 0, locked: false })
  })

  it("lets only people who may change the form change its page", async () => {
    /* A page for a form in Shop, which Sam does not see. */
    const spring = await page()
    await sampleApi.saveLanding({ ...spring, id: "page-shop", slug: "shop", formId: "party" })
    await sampleApi.setRole("sam", "member")
    await sampleApi.joinWorkspace("sam", { name: "Sam Hart", password: "long-enough" })
    expect(await page("page-shop")).toBeUndefined()
    expect(await sampleApi.deleteLanding("page-shop")).toHaveProperty("error")
    expect(await sampleApi.saveLanding({ ...spring, formId: "party" })).toHaveProperty("error")
    expect(await sampleApi.saveLanding({ ...spring, name: "Mine" })).toBeUndefined()
    /* Its link is not told either. */
    expect(await sampleApi.saveLanding({ ...spring, id: "page-new", slug: "shop" })).toHaveProperty("slug")
  })
})

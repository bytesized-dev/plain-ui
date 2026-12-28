import { beforeEach, describe, expect, it, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"

describe("comments, versions and languages, in the sample server", () => {
  beforeEach(async () => {
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => void vi.unstubAllGlobals()
  })
  const spring = async () => (await sampleApi.load())!.forms.find((one) => one.id === "spring")!

  it("keeps a comment with its replies, closes it, and deletes it", async () => {
    const before = await sampleApi.loadComments("spring")
    const note = await sampleApi.addComment("spring", "who", "Too long?")
    if ("error" in note) throw new Error(note.error)
    expect(note.by.name).toBe("Jo Reyes")
    expect(await sampleApi.replyComment(note.id, "A bit.")).toMatchObject({ id: note.id, replies: [{ text: "A bit." }] })
    await sampleApi.closeComment(note.id, true)
    expect((await sampleApi.loadComments("spring"))[0]).toMatchObject({ id: note.id, done: true })
    await sampleApi.deleteComment(note.id)
    expect((await sampleApi.loadComments("spring")).map((one) => one.id)).toEqual(before.map((one) => one.id))
    expect(await sampleApi.replyComment(note.id, "Still there?")).toHaveProperty("error")
  })
  it("keeps a reply to a comment that was there from the start", async () => {
    await sampleApi.replyComment("note-3", "Say so in the text.")
    expect((await sampleApi.loadComments("spring")).find((one) => one.id === "note-3")?.replies.map((one) => one.text)).toEqual(["Say so in the text."])
  })
  it("adds a version with each publish, and the old ones stay as they were", async () => {
    const form = await spring()
    const before = await sampleApi.loadVersions("spring")
    await sampleApi.saveForm({ ...form, draft: { ...form.draft, welcome: null } })
    await sampleApi.publishForm("spring")
    const now = await sampleApi.loadVersions("spring")
    expect(now).toHaveLength(before.length + 1)
    expect(now[0].content.welcome).toBeNull()
    const asKept = (list: typeof now) => list.map(({ id, content }) => JSON.stringify({ id, content }))
    expect(asKept(now.slice(1))).toEqual(asKept(before))
    await sampleApi.nameVersion(now[0].id, "Shorter")
    expect((await sampleApi.loadVersions("spring"))[0].note).toBe("Shorter")
  })
  it("takes the comments and the versions of a form that is deleted for good", async () => {
    await sampleApi.deleteForms(["spring"])
    expect((await sampleApi.loadVersions("spring")).length).toBeGreaterThan(0)
    await sampleApi.emptyBin(["spring"])
    expect(await sampleApi.loadComments("spring")).toEqual([])
    expect(await sampleApi.loadVersions("spring")).toEqual([])
    expect((await sampleApi.loadVersions("workshop")).length).toBe(1)
  })
  it("translates what it knows, and says so when it knows nothing", async () => {
    expect(await sampleApi.translate("spring", "fr", [{ key: "a", text: "Never" }, { key: "b", text: "Something else" }])).toEqual({ a: "Jamais" })
    expect(await sampleApi.translate("spring", "fr", [{ key: "b", text: "Something else" }])).toHaveProperty("error")
  })
  it("keeps the language of an answer", async () => {
    const form = await spring()
    await sampleApi.saveForm({ ...form, settings: { ...form.settings, limit: undefined } })
    const { values } = (await sampleApi.loadAnswers("spring")).find((one) => one.finishedAt && !one.spam)!
    expect(await sampleApi.sendAnswer({ id: "es-1", formId: "spring", startedAt: new Date().toISOString(), values, hidden: {}, language: "es" })).toBeUndefined()
    expect((await sampleApi.loadAnswers("spring")).find((one) => one.id === "es-1")?.language).toBe("es")
  })
})

import { beforeEach, describe, expect, it, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"

describe("brand kits, in the sample server", () => {
  beforeEach(async () => {
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => void vi.unstubAllGlobals()
  })
  const data = async () => (await sampleApi.load())!

  it("adds one, saves it, and changes no form", async () => {
    const { kits, forms } = await data()
    await sampleApi.saveKit({ ...kits![0], id: "mine", name: "Mine" })
    await sampleApi.saveKit({ ...kits![0], name: "Renamed" })
    const now = await data()
    expect(now.kits!.map((one) => one.name)).toEqual(["Mine", "Renamed", "Little Hands"])
    expect(now.forms).toEqual(forms)
  })
  it("starts new forms with a ready made look again when their kit is deleted", async () => {
    await sampleApi.savePreferences({ theme: "kit-studio" })
    await sampleApi.deleteKit("kit-little")
    expect((await data()).preferences.theme).toBe("kit-studio")
    await sampleApi.deleteKit("kit-studio")
    const now = await data()
    expect([now.preferences.theme, now.kits]).toEqual(["plum", []])
    expect(now.forms.find((one) => one.id === "lesson")!.draft.theme.id).toBe("kit-studio")
  })
  it("reads a website, or says that it can't", async () => {
    expect(await sampleApi.readBrand("harbourtea.com")).toMatchObject({ name: "Harbourtea", colours: [expect.stringMatching(/^#[0-9a-f]{6}$/), expect.anything(), expect.anything()] })
    expect(await sampleApi.readBrand("fail.example")).toHaveProperty("error")
  })
})

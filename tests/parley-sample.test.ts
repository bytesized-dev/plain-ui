import { beforeEach, expect, test, vi } from "vitest"

import { sampleApi } from "@/components/parley/app/sample-api"

const KEY = "parley-sample"
let kept: Map<string, string>
beforeEach(async () => {
  kept = new Map()
  vi.stubGlobal("localStorage", { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value), removeItem: (key: string) => void kept.delete(key) })
  await sampleApi.logIn("jo@example.com", "sunny-day-1")
})
const load = async () => (await sampleApi.load())!

test("loading the account reads what is kept once, not once for every form", async () => {
  const parse = vi.spyOn(JSON, "parse")
  const { forms } = await load()
  expect(forms.length).toBeGreaterThan(3)
  expect(parse).toHaveBeenCalledTimes(1)
  parse.mockRestore()
})

test("what was just saved is there on the next read, also in the same call", async () => {
  const [form] = (await load()).forms
  await sampleApi.saveForm({ ...form, name: "A new name", settings: { ...form.settings, closed: true } })
  expect((await load()).forms.find((one) => one.id === form.id)!.name).toBe("A new name")
  /* Writing down who closed it reads what is kept again before the form is saved. */
  expect(JSON.parse(kept.get(KEY)!).doings[0]).toMatchObject({ kind: "form-closed", formId: form.id })
})

test("what another tab saved counts at once", async () => {
  const [form] = (await load()).forms
  const server = JSON.parse(kept.get(KEY)!)
  kept.set(KEY, JSON.stringify({ ...server, data: { ...server.data, forms: server.data.forms.map((one: { id: string }) => (one.id === form.id ? { ...one, name: "From the other tab" } : one)) } }))
  expect((await load()).forms.find((one) => one.id === form.id)!.name).toBe("From the other tab")
})

test("a page that changes what it was given does not change what is kept", async () => {
  const { forms } = await load()
  forms[0].name = "Only here"
  expect((await load()).forms[0].name).not.toBe("Only here")
})

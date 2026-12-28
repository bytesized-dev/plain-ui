import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { SAMPLE_CODE, sampleApi } from "@/components/parley/app/sample-api"
import { ParleyTwoStep } from "@/components/parley/blocks/two-step"

const step = { spare: false, trust: false }

describe("the second step, in the sample server", () => {
  let codes: string[]
  beforeEach(async () => {
    const soon = vi.spyOn(globalThis, "setTimeout").mockImplementation(((done: () => void) => void Promise.resolve().then(done)) as never)
    localStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    codes = ((await sampleApi.setTwoStep(true, SAMPLE_CODE)) as { codes: string[] }).codes
    await sampleApi.signOut()
    return () => soon.mockRestore()
  })
  const logIn = () => sampleApi.logIn("jo@example.com", "long-enough")

  it("lets nobody in with the password alone", async () => {
    expect(await logIn()).toEqual({ secondStep: true })
    expect(await sampleApi.load()).toBeNull()
    expect(await sampleApi.giveCode({ ...step, code: "111111" })).toMatch("not right")
    expect(await sampleApi.load()).toBeNull()
    expect(await sampleApi.giveCode({ ...step, code: SAMPLE_CODE })).toBeUndefined()
    expect(await sampleApi.load()).not.toBeNull()
  })

  it("asks after a new password too", async () => {
    await sampleApi.sendLink("jo@example.com", "reset")
    expect(await sampleApi.newPassword("another-long-one")).toEqual({ secondStep: true })
    expect(await sampleApi.load()).toBeNull()
  })

  it("takes a spare code once", async () => {
    expect(new Set(codes).size).toBe(8)
    await logIn()
    expect(await sampleApi.giveCode({ code: codes[0].toUpperCase(), spare: true, trust: false })).toBeUndefined()
    await sampleApi.signOut()
    await logIn()
    expect(await sampleApi.giveCode({ code: codes[0], spare: true, trust: false })).toMatch("was used")
    /* The code of the app is no spare code, and the other way round. */
    expect(await sampleApi.giveCode({ code: SAMPLE_CODE, spare: true, trust: false })).toMatch("spare code")
  })

  it("does not ask a device that is trusted, or once it is off", async () => {
    await logIn()
    await sampleApi.giveCode({ code: SAMPLE_CODE, spare: false, trust: true })
    await sampleApi.signOut()
    expect(await logIn()).toBeUndefined()
    await sampleApi.setTwoStep(true, SAMPLE_CODE)
    await sampleApi.signOut()
    expect(await logIn()).toEqual({ secondStep: true })
    await sampleApi.giveCode({ ...step, code: SAMPLE_CODE })
    await sampleApi.setTwoStep(false)
    await sampleApi.signOut()
    expect(await logIn()).toBeUndefined()
  })
})

describe("the code after the password", () => {
  /* The field of the code asks what is over it, and jsdom draws nothing. */
  beforeEach(() => {
    document.elementFromPoint = () => null
  })

  it("sends it with the tick, and empties the field when it is wrong", async () => {
    const onCode = vi.fn(async () => ({ error: "That code is not right." }))
    render(<ParleyTwoStep email="jo@example.com" onCode={onCode} onBack={() => {}} />)
    const user = userEvent.setup()
    await user.type(screen.getByRole("textbox", { name: "Code from the app" }), "123456")
    expect(onCode).not.toHaveBeenCalled()
    await user.click(screen.getByRole("checkbox"))
    await user.click(screen.getByRole("button", { name: "Log in" }))
    await waitFor(() => expect(screen.getByText("That code is not right.")).toBeTruthy())
    expect(onCode).toHaveBeenCalledWith({ code: "123456", spare: false, trust: true })
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox")))
    await user.click(screen.getByRole("button", { name: "I don't have my phone" }))
    await user.type(screen.getByRole("textbox", { name: "Spare code" }), "ab12-cd34{Enter}")
    await waitFor(() => expect(onCode).toHaveBeenLastCalledWith({ code: "ab12-cd34", spare: true, trust: true }))
  })
})

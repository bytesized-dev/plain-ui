import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { switchPlan } from "@/lib/form-team"
import { sampleApi } from "@/components/parley/app/sample-api"
import { fullAnswers, sampleAnswers } from "@/components/parley/app/sample-data"
import { PLANS } from "@/components/parley/app/options"
import { ParleyJoin } from "@/components/parley/blocks/join"
import { ParleyPlanChange } from "@/components/parley/blocks/plan-change"
import { ParleySpacePeople } from "@/components/parley/blocks/space-people"

describe("the team and the plan, in the sample server", () => {
  beforeEach(async () => {
    vi.stubGlobal("setTimeout", (done: () => void) => void Promise.resolve().then(done))
    localStorage.clear()
    await sampleApi.logIn("jo@example.com", "long-enough")
    return () => void vi.unstubAllGlobals()
  })
  const data = async () => (await sampleApi.load())!
  const switched = async (amount: number, cycle: "monthly" | "yearly") => {
    const { billing } = await data()
    return switchPlan({ amount: billing.amount!, cycle: billing.cycle, renewsAt: billing.renewsAt! }, { amount, cycle })
  }
  /** Goes on as Sam, who may see Classes and not Shop. */
  const asSam = async (role: "viewer" | "member" = "viewer") => {
    await sampleApi.setRole("sam", role)
    await sampleApi.joinWorkspace("sam", { name: "Sam Hart", password: "long-enough" })
  }

  it("lets someone in once, who then sees and changes only what they may", async () => {
    await sampleApi.signOut()
    expect(await sampleApi.openInvite("sam")).toMatchObject({ workspace: "Fernhill Studio", role: "viewer" })
    await sampleApi.joinWorkspace("sam", { name: "Sam Hart", password: "long-enough" })
    const { account, spaces, forms } = await data()
    expect(account).toMatchObject({ id: "sam", name: "Sam Hart" })
    expect(spaces.map((one) => one.id)).toEqual(["classes"])
    expect(forms.every((one) => one.spaceId === "classes")).toBe(true)
    expect(await sampleApi.deleteForms([forms[0].id])).toHaveProperty("error")
    expect(await sampleApi.openInvite("sam")).toBeNull()
    expect((await sampleApi.loadActivity({}, 1)).doings[0]).toMatchObject({ who: "sam", kind: "person-joined" })
  })
  it("takes someone out of the spaces too", async () => {
    await sampleApi.removeMember("theo")
    expect((await data()).spaces.find((one) => one.id === "shop")!.people).toEqual([])
  })
  it("charges a bigger plan once, with what is left taken off", async () => {
    const { due } = await switched(75_000, "yearly")
    const order = { plan: "team", cycle: "yearly" as const, seats: 5, due }
    await sampleApi.changePlan(order, "key-1")
    await sampleApi.changePlan(order, "key-1")
    const { billing } = await data()
    expect(billing).toMatchObject({ cycle: "yearly", amount: 75_000 })
    expect(billing.invoices).toHaveLength(4)
    const [{ lines, amount, id }] = billing.invoices
    expect(lines!.reduce((sum, one) => sum + one.amount, 0)).toBe(amount)
    expect(amount).toBeLessThan(75_000)
    expect(billing.invoices.filter((one) => one.id === id)).toHaveLength(1)
  })
  it("plans a smaller one for later, and drops it again", async () => {
    await sampleApi.changePlan({ plan: "studio", cycle: "monthly", seats: 1, due: 0 }, "key-2")
    expect((await data()).billing).toMatchObject({ plan: "team", next: { plan: "studio", amount: 1900 } })
    await sampleApi.cancelPlan(false)
    expect((await data()).billing.next).toBeUndefined()
  })
  it("refuses fewer seats than people", async () => {
    expect(await sampleApi.changePlan({ plan: "team", cycle: "monthly", seats: 2, due: 0 }, "key-3")).toHaveProperty("error")
  })
  it("charges only the price that was seen", async () => {
    expect(await sampleApi.changePlan({ plan: "team", cycle: "yearly", seats: 5, due: 75_000 }, "key-4")).toMatchObject({ problem: "price-changed" })
    expect((await data()).billing.invoices).toHaveLength(3)
  })
  it("tells someone nothing about a space that is closed to them", async () => {
    const hidden = (await data()).forms.filter((one) => one.spaceId === "shop").map((one) => one.id)
    await sampleApi.deleteForms([hidden[0]])
    await asSam("member")
    expect(await sampleApi.loadBin()).toEqual([])
    for (const id of hidden) {
      expect(await sampleApi.loadAnswers(id)).toEqual([])
      expect(await sampleApi.loadVersions(id)).toEqual([])
      expect(await sampleApi.loadComments(id)).toEqual([])
    }
    expect((await sampleApi.loadActivity({}, 500)).doings.filter((one) => one.formId && hidden.includes(one.formId))).toEqual([])
    const form = (await data()).forms[0]
    expect(await sampleApi.saveForm({ ...form, spaceId: "shop" })).toHaveProperty("error")
    expect(await sampleApi.saveForm({ ...form, name: "Mine" })).toBeUndefined()
    /* The link of a form that they can't see is taken, so the new one gets another. */
    expect(await sampleApi.saveForm({ ...form, id: "new", slug: "what-next", spaceId: "classes" })).toEqual({ slug: expect.not.stringMatching(/^what-next$/) })
  })
  it("leaves people, money and spaces to who manages", async () => {
    await asSam("member")
    expect(await sampleApi.shareSpace("classes", [])).toHaveProperty("error")
    expect(await sampleApi.saveSpace({ id: "classes", name: "Mine" })).toHaveProperty("error")
    expect(await sampleApi.cancelPlan(true)).toHaveProperty("error")
    expect(await sampleApi.setRole("sam", "admin")).toHaveProperty("error")
    expect(await sampleApi.saveSpace({ id: "own", name: "Trials" })).toBeUndefined()
  })
  it("lets a member leave, and keeps what is there", async () => {
    const { forms } = await data()
    await asSam()
    await sampleApi.deleteAccount()
    await sampleApi.logIn("jo@example.com", "long-enough")
    const after = await data()
    expect(after.forms).toHaveLength(forms.length)
    expect(after.members.some((one) => one.id === "sam")).toBe(false)
  })
  it("keeps who sees a space when it gets another name", async () => {
    await sampleApi.saveSpace({ id: "shop", name: "Store" })
    expect((await data()).spaces.find((one) => one.id === "shop")).toMatchObject({ name: "Store", people: [{ id: "theo" }] })
  })
  it("holds back the answers over the limit, the newest first", async () => {
    await sampleApi.signOut()
    await sampleApi.logIn("full@example.com", "long-enough")
    const { forms, usage } = await data()
    const all = (await Promise.all(forms.map((one) => sampleApi.loadAnswers(one.id)))).flat()
    const stored = Object.values(localStorage).map((one) => JSON.parse(one as string)).find((one) => one?.answers)
    expect(usage.answers.used).toBeGreaterThan(usage.answers.limit)
    expect(stored.answers.length - all.length).toBe(usage.answers.used - usage.answers.limit)
  })
  it("has answers in the month on its first morning too, and all of them for the full plan", () => {
    vi.useFakeTimers({ now: new Date("2027-03-01T00:10:00Z"), toFake: ["Date"] })
    const inMonth = (answers: ReturnType<typeof sampleAnswers>) => answers.filter((one) => !one.spam && one.finishedAt?.startsWith("2027-03"))
    expect(inMonth(sampleAnswers())).toHaveLength(40)
    expect(inMonth(fullAnswers())).toHaveLength(112)
    vi.useRealTimers()
  })
  it("counts the month to the number that the plan shows", async () => {
    const { answers } = (await data()).usage
    const { days } = await sampleApi.loadUsage()
    expect(days.reduce((sum, one) => sum + one.count, 0)).toBe(answers.used)
  })
})

describe("an invite", () => {
  const invite = { workspace: "Fernhill", by: "Jo", role: "member" as const, email: "sam@example.com" }
  it("asks for a name and a password, and goes to what is wrong", async () => {
    const onJoin = vi.fn()
    render(<ParleyJoin invite={invite} onJoin={onJoin} onDecline={vi.fn()} onSignOut={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: "Join" }))
    expect(document.activeElement).toBe(screen.getByLabelText("Your name"))
    expect(onJoin).not.toHaveBeenCalled()
    await userEvent.type(screen.getByLabelText("Your name"), "Sam")
    await userEvent.type(screen.getByLabelText(/New password/), "long-enough")
    await userEvent.click(screen.getByRole("button", { name: "Join" }))
    expect(onJoin).toHaveBeenCalledWith({ name: "Sam", password: "long-enough" })
  })
  it("does not let the wrong person in", () => {
    render(<ParleyJoin invite={invite} you="jo@example.com" onJoin={vi.fn()} onDecline={vi.fn()} onSignOut={vi.fn()} />)
    expect(screen.queryByRole("button", { name: "Join" })).toBeNull()
    expect(screen.getByRole("button", { name: "Sign out and go on" })).toBeTruthy()
  })
})

describe("who sees a space", () => {
  const members = [{ id: "jo", name: "Jo", email: "jo@example.com", role: "owner" as const }, { id: "theo", name: "Theo", email: "theo@example.com", role: "member" as const }]
  it("keeps everyone in when it stops being for everyone, and goes back when it was not saved", async () => {
    const onSave = vi.fn().mockResolvedValueOnce({ error: "Not now." })
    render(<ParleySpacePeople members={members} onSave={onSave} />)
    await userEvent.click(screen.getByRole("radio", { name: /Only some people/ }))
    expect(onSave).toHaveBeenCalledWith([{ id: "theo", access: "edit" }])
    expect(await screen.findByText("Not now.")).toBeTruthy()
    expect(screen.getByRole("radio", { name: /Everyone/ }).getAttribute("aria-checked")).toBe("true")
  })
})

describe("another plan", () => {
  const billing = { plan: "team", cycle: "monthly" as const, amount: 7500, renewsAt: new Date(Date.now() + 10 * 86_400_000).toISOString(), card: { brand: "Visa", last4: "4242", expires: "08 / 29" }, invoices: [] }
  it("does nothing until something changes, and refuses too few seats", async () => {
    const onPay = vi.fn()
    render(<ParleyPlanChange plans={PLANS.slice(1)} billing={billing} seats={5} people={4} onPay={onPay} />)
    expect(screen.getByRole("button", { name: "Pick what changes" }).hasAttribute("disabled")).toBe(true)
    const seats = screen.getByRole("spinbutton", { name: "Seats" })
    await userEvent.clear(seats)
    await userEvent.type(seats, "3")
    await userEvent.click(screen.getByRole("button", { name: "Change it" }))
    expect(onPay).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(seats)
    await userEvent.clear(seats)
    await userEvent.type(seats, "8")
    await userEvent.click(screen.getByRole("button", { name: /^Pay \$/ }))
    await waitFor(() => expect(onPay).toHaveBeenCalledWith({ plan: "team", cycle: "monthly", seats: 8, due: expect.any(Number) }, expect.objectContaining({ key: expect.any(String) })))
  })
})

import { describe, expect, it } from "vitest"

import { accessTo, afterCycle, doingsFile, doingsIn, forecast, limitState, switchPlan, type FormDoing } from "@/lib/form-team"

describe("who sees a space", () => {
  const theo = { id: "theo", role: "member" as const }
  it("lets everyone in without a list, and only the people on it with one", () => {
    expect(accessTo(undefined, theo)).toBe("edit")
    expect(accessTo([], theo)).toBeUndefined()
    expect(accessTo([{ id: "theo", access: "look" }], theo)).toBe("look")
  })
  it("never locks out an admin, and never lets a viewer change something", () => {
    expect(accessTo([], { id: "mina", role: "admin" })).toBe("edit")
    expect(accessTo(undefined, { id: "sam", role: "viewer" })).toBe("look")
    expect(accessTo([{ id: "sam", access: "edit" }], { id: "sam", role: "viewer" })).toBe("look")
  })
})

describe("another plan", () => {
  const now = new Date(2026, 5, 15, 12)
  const paid = { amount: 3000, cycle: "monthly" as const, renewsAt: new Date(2026, 5, 30, 12).toISOString() }
  it("takes off what is left when it costs more", () => {
    const { starts, credit, due } = switchPlan(paid, { amount: 6000, cycle: "monthly" }, now)
    expect(starts).toBe("today")
    expect(credit).toBe(Math.round(3000 * (15 / 31)))
    expect(due).toBe(6000 - credit)
  })
  it("waits for the paid day when it costs less, or goes back to months", () => {
    expect(switchPlan(paid, { amount: 1000, cycle: "monthly" }, now)).toEqual({ starts: "later", credit: 0, due: 0, nextAt: paid.renewsAt })
    expect(switchPlan({ ...paid, amount: 30_000, cycle: "yearly" }, { amount: 60_000, cycle: "monthly" }, now).starts).toBe("later")
  })
  it("starts today when the paid time is over", () => {
    expect(switchPlan({ ...paid, renewsAt: new Date(2026, 5, 1).toISOString() }, { amount: 1000, cycle: "monthly" }, now)).toMatchObject({ starts: "today", credit: 0, due: 1000 })
  })
  it("ends on the last day of a short month", () => {
    expect(afterCycle(new Date(2026, 0, 31, 12), "monthly").toDateString()).toBe(new Date(2026, 1, 28).toDateString())
    expect(afterCycle(new Date(2028, 1, 29, 12), "yearly").toDateString()).toBe(new Date(2029, 1, 28).toDateString())
    expect(afterCycle(new Date(2026, 2, 31, 12), "monthly", true).toDateString()).toBe(new Date(2026, 1, 28).toDateString())
  })
})

describe("the month", () => {
  const days = (...counts: number[]) => counts.map((count) => ({ count }))
  it("says nothing in the first days, and then goes by the last week without today", () => {
    expect(forecast(days(5, 5, 5), 30)).toBeUndefined()
    expect(forecast(days(100, 10, 10, 10, 10, 10, 10, 10, 0), 30)).toBe(170 + 10 * 21)
  })
  it("warns at 80 percent", () => {
    expect([79, 80, 99, 100, 112].map((used) => limitState(used, 100))).toEqual(["fine", "near", "near", "over", "over"])
  })
})

describe("what happened", () => {
  const doing = (id: string, more: Partial<FormDoing>): FormDoing => ({ id, at: "2026-06-10T10:00:00Z", who: "jo", name: "Jo", kind: "form-made", ...more })
  const all = [doing("a", { at: "2026-06-01T10:00:00Z" }), doing("b", { who: "mina", kind: "plan-paid" }), doing("c", { at: "2026-06-11T10:00:00Z" })]
  const now = Date.parse("2026-06-12T10:00:00Z")
  it("is filtered, the newest first", () => {
    expect(doingsIn(all, {}, now).map((one) => one.id)).toEqual(["c", "b", "a"])
    expect(doingsIn(all, { group: "money" }, now).map((one) => one.id)).toEqual(["b"])
    expect(doingsIn(all, { who: "jo", days: 7 }, now).map((one) => one.id)).toEqual(["c"])
  })
  it("is a file that no spreadsheet runs", () => {
    expect(doingsFile([doing("a", { about: '=HYPERLINK("x")' })]).split("\r\n")[1]).toBe('"2026-06-10T10:00:00Z","Jo","made","\'=HYPERLINK(""x"")"')
  })
})

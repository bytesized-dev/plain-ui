import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { sampleApi as parley } from "@/components/parley/app/sample-api"

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2027-01-10T10:00:00Z"), shouldAdvanceTime: true, advanceTimeDelta: 200 })
})
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

const EMAIL = "jo@example.com"
const card = { name: "Jo Rivera", number: "4242424242424242", expires: "12 / 39", cvc: "123" }
const seats = { plan: "team", cycle: "monthly" as const, seats: 2, card }

type Try = { enter: () => Promise<unknown>; pay: (key: string) => Promise<unknown>; count: () => Promise<number> }
const SAMPLES: [string, Try][] = [
  ["parley", { enter: () => parley.logIn(EMAIL, "password"), pay: (key) => parley.pay(seats, key), count: async () => (await parley.load())!.billing.invoices.length }],
]

test.each(SAMPLES)("the sample server of %s charges once for each key", async (name, sample) => {
  /* A key is never used for two payments, so two samples share none. */
  const [one, two] = [`${name} 1`, `${name} 2`]
  await sample.enter()
  const before = await sample.count()
  const first = await sample.pay(one)
  expect(first ?? {}).not.toHaveProperty("error")
  expect(await sample.pay(one)).toEqual(first)
  expect(await sample.count()).toBe(before + 1)
  await sample.pay(two)
  expect(await sample.count()).toBe(before + 2)
})

import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { take, wait } from "@/lib/sample-store"

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

/** How long it takes until this is over. */
async function lasts(waiting: Promise<void>) {
  let over = false
  void waiting.then(() => (over = true))
  let ms = 0
  while (!over && ms < 10_000) {
    await vi.advanceTimersByTimeAsync(1)
    ms++
  }
  return ms
}

test("a load or a save takes a tenth of the time", async () => {
  expect(await lasts(wait(300))).toBe(30)
  expect(await lasts(wait(700))).toBe(70)
})

test("what someone watches takes all of its time", async () => {
  const { signal } = new AbortController()
  expect(await lasts(wait(1200))).toBe(1200)
  expect(await lasts(wait(22, signal))).toBe(22)
  expect(await lasts(wait(500, signal))).toBe(500)
  expect(await lasts(take(100))).toBe(100)
})

test("a wait that is stopped ends at once", async () => {
  const stop = new AbortController()
  const waiting = expect(wait(500, stop.signal)).rejects.toBe("enough")
  stop.abort("enough")
  await waiting
  await expect(wait(500, stop.signal)).rejects.toBe("enough")
})

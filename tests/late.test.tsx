// @vitest-environment jsdom
import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import { ParleyButton } from "@/components/parley/ui/button"

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())
const later = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))

test("a button that waits a moment shows no spinner, and takes no second press at once", async () => {
  const press = vi.fn()
  const { rerender } = render(<ParleyButton pending onClick={press}>Save</ParleyButton>)
  const button = screen.getByRole("button")
  expect(button.getAttribute("aria-disabled")).toBe("true")
  act(() => button.click())
  expect(press).not.toHaveBeenCalled()
  await later(100)
  rerender(<ParleyButton onClick={press}>Save</ParleyButton>)
  await later(500)
  expect(screen.queryByRole("status")).toBeNull()
})

test("a button that waits longer shows its spinner until it is over", async () => {
  const { rerender } = render(<ParleyButton pending>Save</ParleyButton>)
  expect(screen.queryByRole("status")).toBeNull()
  await later(200)
  expect(screen.getByRole("status")).toBeTruthy()
  rerender(<ParleyButton>Save</ParleyButton>)
  expect(screen.queryByRole("status")).toBeNull()
})

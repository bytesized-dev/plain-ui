import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"

import { ACCOUNTS, CATEGORIES, RECURRING, TODAY } from "@/docs/samples/dusk-budget-screen"
import { DuskBudgetScreen, type DuskBudgetProps } from "@/components/screens/dusk-budget-screen"

const show = (props: DuskBudgetProps) => render(<DuskBudgetScreen accounts={ACCOUNTS} today={TODAY} {...props} />)
const card = (name: string) => screen.getByRole("region", { name }).textContent

test("the cards say so when there is no category and nothing repeats", () => {
  show({ categories: [], recurring: [] })
  expect(card("Where it goes")).toContain("No categories yet.")
  expect(card("Coming up")).toContain("Nothing repeats yet.")
})

test("Coming up says so when everything that repeats is paid", () => {
  const rent = RECURRING[0]!
  show({ categories: CATEGORIES, recurring: [rent], transactions: [{ id: "t", on: `${TODAY.slice(0, 7)}-01`, name: rent.name, amount: rent.amount, account: ACCOUNTS[0]!.id, recurring: rent.id, category: rent.category, reviewed: true }] })
  expect(card("Coming up")).toContain("Nothing else is due this month.")
  expect(card("Where it goes")).not.toContain("No categories yet.")
})

test("a card with rows has no such words", () => {
  show({ categories: CATEGORIES, recurring: RECURRING })
  expect(card("Coming up")).toContain(RECURRING[0]!.name)
  expect(card("Coming up")).not.toMatch(/Nothing/)
})

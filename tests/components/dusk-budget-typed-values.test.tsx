import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import * as budget from "@/docs/samples/dusk-budget-screen";
import { DuskBudgetScreen } from "@/components/screens/dusk-budget-screen";

const user = userEvent.setup();
const dialog = () => within(screen.getByRole("dialog"));
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

/** A callback that keeps what a server gets of each call. */
function server() {
  const got: unknown[][] = [];
  return { got, save: vi.fn((...sent: unknown[]) => void got.push(JSON.parse(JSON.stringify(sent)))) };
}

describe("a budget", () => {
  const item = { ...budget.TRANSACTIONS.find((t) => t.amount < 0)!, id: "p", category: "food" };
  const show = (more: object) => {
    const { got, save } = server();
    render(<DuskBudgetScreen accounts={budget.ACCOUNTS} categories={budget.CATEGORIES} transactions={[{ ...item, ...more }]} today={budget.TODAY} defaultPage="transactions" defaultOpen="p" onChange={save} />);
    return got;
  };

  test("a note that is emptied is sent", async () => {
    const got = show({ note: "Tickets" });
    const note = screen.getAllByLabelText("Note")[0];
    fireEvent.change(note, { target: { value: "" } });
    fireEvent.blur(note);
    await waitFor(() => expect(got).toEqual([[["p"], { note: null }]]));
  });

  test("a split that is put back together is sent, and shows as one piece", async () => {
    const got = show({ parts: [{ category: "food", amount: item.amount + 100 }, { category: "home", amount: -100 }] });
    press("Put it back together");
    await waitFor(() => expect(got).toEqual([[["p"], { parts: null }]]));
    expect(screen.queryByRole("button", { name: "Put it back together" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Split" }).length).toBeGreaterThan(0);
  });
});

test("a cleared part of a split stays empty", async () => {
  const one = budget.TRANSACTIONS.find((t) => t.amount < -2000 && !t.parts)!;
  render(<DuskBudgetScreen accounts={budget.ACCOUNTS} categories={budget.CATEGORIES} transactions={budget.TRANSACTIONS} today={budget.TODAY} onChange={vi.fn()} defaultPage="transactions" defaultOpen={one.id} />);
  await user.click(screen.getByRole("button", { name: "Split" }));
  const field = dialog().getByLabelText<HTMLInputElement>("Amount of part 1");
  await user.clear(field);
  expect(field.value).toBe("");
  await user.type(field, "5");
  await user.tab();
  expect(field.value).toBe("5.00");
});

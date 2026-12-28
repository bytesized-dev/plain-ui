import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import { CounterOrdersScreen, type Order } from "@/components/screens/counter-orders-screen";
import { RecordCrmScreen, type CrmField, type CrmValue } from "@/components/screens/record-crm-screen";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

afterEach(() => vi.restoreAllMocks());

const typed: [string, number][] = [
  ["12,50", 12.5],
  ["12.50", 12.5],
  [".50", 0.5],
  [",5", 0.5],
  ["1,250", 1250],
  ["1.250", 1250],
  ["1.250,00", 1250],
  ["1,250.00", 1250],
];
const enter = (field: HTMLElement, value: string) => {
  fireEvent.change(field, { target: { value } });
  fireEvent.keyDown(field, { key: "Enter" });
};

/* ------------------------------------------------------------ Orders */

const order: Order = { id: "o", number: "#1048", date: "2026-12-24T08:00:00", lines: [{ id: "l", title: "Lamp", price: 200_000, quantity: 1 }], payments: [{ id: "p", date: "2026-12-24T08:00:00", amount: 200_000, method: "Card" }] };
function refund(currency?: string, onUpdate = vi.fn()) {
  render(<CounterOrdersScreen now="2026-12-24T10:00:00" currency={currency} defaultOrders={[order]} defaultPlace={{ page: "refund", id: "o" }} onUpdate={onUpdate} />, { wrapper: TooltipProvider });
  return { onUpdate, field: screen.getByLabelText<HTMLInputElement>("Manual") };
}

test.each(typed)("a refund of %s sends that amount", async (text, amount) => {
  const { onUpdate, field } = refund();
  fireEvent.change(field, { target: { value: text } });
  await userEvent.click(screen.getByRole("button", { name: /^Refund \$/ }));
  await waitFor(() => expect(onUpdate).toHaveBeenCalledOnce());
  expect(JSON.stringify(onUpdate.mock.calls[0])).toContain(`"amount":${amount * 100},`);
});

test.each(["1,2,3", "12 50", "-5"])("a refund of %s is refused", (text) => {
  const { field } = refund();
  fireEvent.change(field, { target: { value: text } });
  expect(screen.getByText("Enter an amount, such as 12.50")).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: /^Refund \$/ }).disabled).toBe(true);
});

test("money with three decimals is read as the field writes it", () => {
  const { field } = refund("KWD");
  fireEvent.change(field, { target: { value: "12.500" } });
  expect(screen.getByRole("button", { name: /^Refund KWD/ }).textContent).toMatch(/12\.500$/);
});

/* ------------------------------------------------------------ Records */

function crm(type: CrmField["type"], value: CrmValue) {
  const onUpdate = vi.fn();
  render(
    <>
      <RecordCrmScreen
        now="2026-12-24T10:00:00Z"
        fields={{ companies: [{ id: "it", name: "Detail", type }] }}
        views={[{ id: "all", name: "All", object: "companies", layout: "table", columns: [{ field: "it" }], sorts: [], filters: [] }]}
        companies={[{ id: "acme", name: "Acme", values: { it: value }, createdAt: "2026-12-01T10:00:00Z" }]}
        defaultPlace={{ page: "companies", view: "all" }}
        onUpdate={onUpdate}
      />
      <Toaster />
    </>,
    { wrapper: TooltipProvider }
  );
  const cell = document.querySelector<HTMLElement>('[data-row="acme"] > [data-col="1"]')!;
  fireEvent.click(cell);
  fireEvent.keyDown(cell, { key: "Enter" });
  return { onUpdate, field: screen.getByRole<HTMLInputElement>("textbox", { name: "Detail" }) };
}

test.each([...typed, ["$1.5k", 1500], ["-$6", -6]] as [string, number][])("%s in a money field of a record is that amount", async (text, amount) => {
  const { onUpdate, field } = crm("money", null);
  enter(field, text);
  await waitFor(() => expect(onUpdate.mock.calls).toEqual([["companies", ["acme"], { values: { it: amount * 100 } }]]));
});

test.each(["1,2,3", "10 - 12"])("%s in a money field is refused, also when the field is left", async (text) => {
  const { onUpdate, field } = crm("money", 700);
  enter(field, text);
  expect(await screen.findByText(`"${text}" does not fit in Detail.`)).toBeTruthy();
  expect(field.getAttribute("aria-invalid")).toBe("true");
  act(() => field.blur());
  expect(onUpdate).not.toHaveBeenCalled();
});

test("a number of a record with three decimals can be changed", async () => {
  const { onUpdate, field } = crm("number", 1.234);
  enter(field, field.value.replace("4", "5"));
  await waitFor(() => expect(onUpdate.mock.calls).toEqual([["companies", ["acme"], { values: { it: 1.235 } }]]));
});

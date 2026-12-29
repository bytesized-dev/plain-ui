// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

import { formatMoney, moneyParts, scaleAmount, splitAmount, sumOf, takeRate } from "@/lib/money-tools";
import { MoneyInput } from "@/components/ui/money-input";
import { TrendChart } from "@/components/ui/trend-chart";

afterEach(cleanup);

test("split parts always add up", () => {
  expect(splitAmount(1000, [1, 1, 1])).toEqual([334, 333, 333]);
  expect(splitAmount(-100, [1, 1, 1])).toEqual([-34, -33, -33]);
  expect(splitAmount(5, [0, 0])).toEqual([0, 0]);
  for (let n = 1; n < 300; n += 1) expect(sumOf(splitAmount(n * 7919, [n, 3, 0.37, n % 5]))).toBe(n * 7919);
});

test("a rate rounds once, half away from zero", () => {
  expect(takeRate(1050, 500)).toBe(53);
  expect(takeRate(-1050, 500)).toBe(-53);
  expect(scaleAmount(9_007_199_254_740_991, 3, 3)).toBe(9_007_199_254_740_991);
});

test("writes money", () => {
  expect(formatMoney(-125050, "USD")).toBe("\u2212$1,250.50");
  expect(formatMoney(4800, "JPY")).toBe("¥4,800");
  expect(moneyParts(125050, "USD")).toEqual({ whole: "$1,250", cents: ".50" });
});

function Amount({ start = null, onValue, ...props }: { start?: number | null; onValue?: (v: number | null) => void; currency?: string; locale?: string; digits?: number }) {
  const [value, setValue] = useState<number | null>(start);
  return (
    <MoneyInput
      aria-label="Amount"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValue?.(next);
      }}
      {...props}
    />
  );
}
const field = () => screen.getByLabelText<HTMLInputElement>("Amount");
const type = (value: string) => fireEvent.change(field(), { target: { value } });
const paste = (text: string) => fireEvent.paste(field(), { clipboardData: { getData: () => text } });

test.each(["1٬250٫50", "١٬٢٥٠٫٥٠", "۱٬۲۵۰٫۵۰"])("keeps the decimal in %s", (text) => {
  const onValue = vi.fn();
  render(<Amount locale="ar-EG" onValue={onValue} />);
  paste(text);
  expect(onValue).toHaveBeenLastCalledWith(125050);
});

test("changing trim updates the display without changing the amount", () => {
  const onValueChange = vi.fn();
  const input = (trim: boolean) => <MoneyInput aria-label="Amount" value={125050} trim={trim} onValueChange={onValueChange} />;
  const { rerender } = render(input(false));
  rerender(input(true));
  expect(field().value).toBe("1,250.5");
  rerender(input(false));
  expect(field().value).toBe("1,250.50");
  expect(onValueChange).not.toHaveBeenCalled();
});

test("groups what is typed and gives cents", () => {
  const onValue = vi.fn();
  render(<Amount onValue={onValue} />);
  type("1234567.8");
  expect(field().value).toBe("1,234,567.8");
  expect(onValue).toHaveBeenLastCalledWith(123456780);
  type("12ab3");
  expect(field().value).toBe("123");
  type("");
  expect(onValue).toHaveBeenLastCalledWith(null);
});

test.each([
  ["1,250.50", "en-US", "USD", 125050],
  ["1.250,50", "en-US", "USD", 125050],
  ["$ 1,250", "en-US", "USD", 125000],
  ["1.250,50", "de-DE", "EUR", 125050],
  ["4,800", "en-US", "JPY", 4800],
  ["4,800.50", "en-US", "JPY", 4800],
  ["1234.567", "en-US", "USD", 123456],
  ["1,234.567", "en-US", "USD", 123456],
  ["1.234.567", "en-US", "USD", 123456700],
  ["0.125", "en-US", "USD", 12],
])("reads %s pasted in %s", (text, locale, currency, cents) => {
  const onValue = vi.fn();
  render(<Amount onValue={onValue} locale={locale} currency={currency} />);
  paste(text);
  expect(onValue).toHaveBeenLastCalledWith(cents);
});

test("reads a pasted number of shares with all its decimals", () => {
  const onValue = vi.fn();
  render(<Amount onValue={onValue} digits={8} />);
  paste("1.234");
  expect(onValue).toHaveBeenLastCalledWith(123400000);
  paste("1,234");
  expect(onValue).toHaveBeenLastCalledWith(123400000000);
});

test.each(["readOnly", "disabled"])("an amount that is %s does not change", (prop) => {
  const onValue = vi.fn();
  render(<Amount start={125000} onValue={onValue} {...{ [prop]: true }} />);
  field().setSelectionRange(2, 2);
  fireEvent.keyDown(field(), { key: "Backspace" });
  paste("5");
  expect(field().value).toBe("1,250.00");
  expect(onValue).not.toHaveBeenCalled();
});

test("the arrow keys walk the chart", () => {
  const onAt = vi.fn();
  render(<TrendChart label="Balance" labels={["Mon", "Tue", "Wed"]} lines={[{ name: "Balance", values: [1, null, 3] }]} onAtChange={onAt} />);
  const chart = screen.getByRole("slider");
  expect(chart.getAttribute("aria-valuetext")).toBe("Wed, Balance 3");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(onAt).toHaveBeenLastCalledWith(1);
  expect(chart.getAttribute("aria-valuetext")).toBe("Tue");
  fireEvent.keyDown(chart, { key: "Escape" });
  expect(onAt).toHaveBeenLastCalledWith(null);
});

test("an empty chart says so", () => {
  render(<TrendChart label="Balance" labels={[]} lines={[]} />);
  expect(screen.getByText("Nothing to draw yet")).toBeTruthy();
});

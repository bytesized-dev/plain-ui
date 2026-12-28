/*
 * What the billing screens share: a payment that is refused, lost or slow, a
 * change that is not saved, a price that comes late, and a form that is wrong.
 */
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { PayDialog } from "@/components/blocks/pay-dialog";
import { PaymentProblem, PaymentSlot, usePay, type Payment } from "@/components/blocks/payment-slot";
import { emailProblem, TextField, useFields } from "@/components/blocks/text-fields";
import { GlacierCheckoutScreen } from "@/components/screens/glacier-checkout-screen";
import { StitchCheckoutScreen } from "@/components/screens/stitch-checkout-screen";
import { useAnswer, useNotice, usePages, useSaves } from "@/lib/block-hooks";

/** A promise the test settles by hand. */
function slow<T>() {
  let give!: (value: T) => void;
  let lose!: (reason: unknown) => void;
  const promise = new Promise<T>((resolve, reject) => ((give = resolve), (lose = reject)));
  return { promise, give, lose };
}
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const type = (label: string, value: string) => fireEvent.change(screen.getByRole("textbox", { name: label }), { target: { value } });

/* ----------------------------------------------------------- one payment */

function Till({ onPay, onCheck, onPaid }: { onPay: (order: string, payment: Payment) => never | Promise<never> | unknown; onCheck?: (key: string) => unknown; onPaid?: () => void }) {
  const pay = usePay<string>({ onPay: onPay as never, onCheck: onCheck as never, onPaid });
  return (
    <>
      <PaymentProblem pay={pay} />
      <button onClick={() => void pay.pay("tea")}>Pay</button>
      <button onClick={pay.reset}>Again</button>
      <output>{pay.state}</output>
    </>
  );
}

test("two quick presses make one payment", async () => {
  const wait = slow<undefined>();
  const onPay = vi.fn(() => wait.promise);
  render(<Till onPay={onPay} />);
  press("Pay");
  press("Pay");
  expect(onPay).toHaveBeenCalledTimes(1);
  await act(async () => wait.give(undefined));
  press("Pay");
  expect(onPay).toHaveBeenCalledTimes(1);
  press("Again");
  press("Pay");
  expect(onPay).toHaveBeenCalledTimes(2);
});

test("a refused card says why, takes the focus, and the next try has a new key", async () => {
  const onPay = vi.fn(async () => ({ error: "The bank said no.", problem: "declined" }));
  render(<Till onPay={onPay} />);
  press("Pay");
  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain("Your card was declined");
  expect(alert.textContent).toContain("The bank said no.");
  /* The focus follows once the message is drawn. */
  await waitFor(() => expect(document.activeElement).toBe(alert));
  press("Pay");
  await waitFor(() => expect(onPay).toHaveBeenCalledTimes(2));
  const keys = onPay.mock.calls.map((call) => (call as unknown as [string, Payment])[1].key);
  expect(keys[0]).not.toBe(keys[1]);
});

test("a payment that got lost can only be checked, with the same key", async () => {
  const onPay = vi.fn(async () => Promise.reject(new Error("offline")));
  const onCheck = vi.fn(async () => undefined);
  const onPaid = vi.fn();
  render(<Till onPay={onPay} onCheck={onCheck} onPaid={onPaid} />);
  press("Pay");
  fireEvent.click(await screen.findByRole("button", { name: "Check the payment" }));
  await waitFor(() => expect(onPaid).toHaveBeenCalledTimes(1));
  expect(onCheck).toHaveBeenCalledWith((onPay.mock.calls[0] as unknown as [string, Payment])[1].key);
});

/* ------------------------------------------------------------ pay dialog */

const QUOTE = { lines: [{ label: "Studio", amount: 6000 }], dueToday: 4200, next: { amount: 6000, on: "2027-01-24" } };

test("the pay dialog waits for the price, then the button says it", async () => {
  const price = slow<typeof QUOTE>();
  const onPaid = vi.fn();
  const onPay = vi.fn(async () => ({ id: "1" }));
  render(<PayDialog title="Move to Studio" description="Now." order={(card) => ({ card })} onQuote={() => price.promise} ways={[{ id: "visa", brand: "Visa", last4: "4242" }]} onPay={onPay} onPaid={onPaid} onClose={() => {}} />);
  press("Pay");
  expect(onPay).not.toHaveBeenCalled();
  await act(async () => {
    await new Promise((done) => setTimeout(done, 5));
    price.give(QUOTE);
  });
  fireEvent.click(await screen.findByRole("button", { name: "Pay $42.00" }));
  await waitFor(() => expect(onPaid).toHaveBeenCalledWith({ id: "1" }, QUOTE));
  expect((onPay.mock.calls[0] as unknown[])[0]).toEqual({ card: "visa" });
});

test("the pay dialog can ask for the price again, and stays open while it pays", async () => {
  const onQuote = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(QUOTE);
  const wait = slow<undefined>();
  const onClose = vi.fn();
  render(<PayDialog title="Move" description="Now." order={() => 1} onQuote={onQuote} onPay={() => wait.promise} onPaid={() => {}} onClose={onClose} />);
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
  fireEvent.click(await screen.findByRole("button", { name: "Pay $42.00" }));
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  press("Go back");
  expect(onClose).not.toHaveBeenCalled();
  await act(async () => wait.give(undefined));
});

/* ----------------------------------------------------------------- hooks */

test("useAnswer keeps the newest answer, not the last one to arrive", async () => {
  const first = slow<string>();
  const second = slow<string>();
  const { result, rerender } = renderHook(({ at }) => useAnswer<string>(at, () => (at === "a" ? first.promise : second.promise), "No price"), { initialProps: { at: "a" } });
  await act(() => new Promise((done) => setTimeout(done, 5)));
  rerender({ at: "b" });
  await act(async () => {
    await new Promise((done) => setTimeout(done, 5));
    second.give("new");
    first.give("old");
  });
  expect(result.current.data).toBe("new");
});

test("useSaves runs one at a time and says which one failed", async () => {
  const { result } = renderHook(() => useSaves());
  const wait = slow<{ error: string }>();
  let one!: Promise<unknown>;
  let two: unknown;
  await act(async () => {
    one = result.current.save("a", () => wait.promise, "Not saved");
    two = await result.current.save("b", () => undefined, "Not saved");
  });
  expect(two).toBeNull();
  expect(result.current.busy).toBe("a");
  await act(async () => {
    wait.give({ error: "Full" });
    await one;
  });
  expect(result.current.problem("a")).toBe("Full");
  expect(result.current.problem("b")).toBe("");
});

test("usePages gives the title of the new page the focus", async () => {
  function Pages() {
    const { page, go, heading } = usePages<"one" | "two">("one");
    return (
      <>
        <h1 key={page} ref={heading} tabIndex={-1}>
          {page}
        </h1>
        <button onClick={() => go("two")}>Next</button>
      </>
    );
  }
  window.scrollTo = () => {};
  render(<Pages />);
  press("Next");
  expect(document.activeElement?.textContent).toBe("two");
});

test("useNotice goes away by itself", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useNotice(1));
  act(() => result.current[1]("Saved"));
  expect(result.current[0]).toBe("Saved");
  act(() => vi.advanceTimersByTime(1100));
  expect(result.current[0]).toBe("");
  vi.useRealTimers();
});

/* ---------------------------------------------------------------- fields */

test("a form shows what is wrong, goes to the first one, and forgets it while they type", async () => {
  const sent = vi.fn();
  function Form() {
    const form = useFields({ email: "", name: "" }, (v) => ({ email: emailProblem(v.email), name: v.name ? "" : "Enter your name" }));
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (form.check()) sent(form.values);
        }}
      >
        <TextField form={form} name="email" label="Email" />
        <TextField form={form} name="name" label="Name" />
        <button type="submit">Send</button>
      </form>
    );
  }
  render(<Form />);
  fireEvent.blur(screen.getByRole("textbox", { name: "Email" }));
  expect(screen.queryByText("Enter your email address")).toBeNull();
  press("Send");
  expect(screen.getByText("Enter your email address")).toBeTruthy();
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Email" })));
  type("Email", "jo@plain");
  expect(screen.queryByText("Enter your email address")).toBeNull();
  fireEvent.blur(screen.getByRole("textbox", { name: "Email" }));
  expect(screen.getByText("That email address is not complete")).toBeTruthy();
  type("Email", "jo@plainui.dev");
  type("Name", "Jo");
  press("Send");
  expect(sent).toHaveBeenCalledWith({ email: "jo@plainui.dev", name: "Jo" });
});

/* --------------------------------------------------------------- screens */

test("glacier says it is paid when the answer has no order number", async () => {
  render(
    <GlacierCheckoutScreen
      product={{ id: "a", name: "Album", price: { kind: "fixed", amount: 900 } }}
      start={{ email: "jo@plainui.dev", name: "Jo", postcode: "1" }}
      onQuote={async () => ({ lines: [], dueToday: 900 })}
      onPay={async () => undefined}
    />
  );
  fireEvent.click(await screen.findByRole("button", { name: "Pay $9" }));
  expect(await screen.findByRole("heading", { name: "Thank you" })).toBeTruthy();
});

test("stitch opens the step again when the server refuses an address", async () => {
  const start = { email: "jo@plainui.dev", name: "Jo", street: "Mercer Street 1", city: "New York", postcode: "9", country: "US", methodId: "post" };
  render(
    <StitchCheckoutScreen
      items={[{ id: "a", name: "Hat", size: "One size", quantity: 1, price: 1000 }]}
      defaultStep="review"
      start={start}
      onMethods={async () => [{ id: "post", label: "Monday", price: 0 }]}
      onQuote={async (choice) => ({ subtotal: 1000, total: 1000, ...(choice.delivery?.kind === "deliver" && choice.delivery.methodId && { delivery: 0 }) })}
      onPlace={async () => ({ error: "There is no such postcode", at: "postcode" })}
    />
  );
  const place = await screen.findByRole("button", { name: "Place the order, $10" });
  await waitFor(() => expect(place.getAttribute("aria-disabled")).not.toBe("true"), { timeout: 3000 });
  fireEvent.click(place);
  expect(await screen.findByText("There is no such postcode")).toBeTruthy();
  expect(screen.getByRole("textbox", { name: "Postcode" })).toBeTruthy();
});

test("without onCheck a lost payment is sent again with the same key and order", async () => {
  const onPay = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
  render(<Till onPay={onPay} />);
  press("Pay");
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("paid"));
  expect(onPay.mock.calls[0][1].key).toBe(onPay.mock.calls[1][1].key);
});

test("the pay dialog stays open while nobody knows if it was paid", async () => {
  const onClose = vi.fn();
  const onCheck = vi.fn(async () => ({ error: "It was refused.", problem: "declined" as const }));
  render(<PayDialog title="Move" description="Now." order={() => 1} quote={QUOTE} onPay={async () => Promise.reject(new Error("offline"))} onCheck={onCheck} onPaid={() => {}} onClose={onClose} />);
  press("Pay $42.00");
  const check = await screen.findByRole("button", { name: "Check the payment" });
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  press("Go back");
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(check);
  await screen.findByText("It was refused.");
  press("Go back");
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("the pay dialog asks for the new total when the price has changed", async () => {
  const onQuote = vi.fn().mockResolvedValueOnce(QUOTE).mockResolvedValue({ lines: [], dueToday: 5000 });
  render(<PayDialog title="Move" description="Now." order={() => 1} onQuote={onQuote} onPay={async () => ({ error: "It costs more now.", problem: "price-changed" })} onPaid={() => {}} onClose={() => {}} />);
  fireEvent.click(await screen.findByRole("button", { name: "Pay $42.00" }));
  expect(await screen.findByRole("button", { name: "Pay $50.00" })).toBeTruthy();
});

test("a button that loads the card fields again does not send the form", async () => {
  const onRetry = vi.fn();
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  render(
    <form onSubmit={onSubmit}>
      <PaymentSlot status="failed" onRetry={onRetry} />
    </form>
  );
  press("Try again");
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(onSubmit).not.toHaveBeenCalled();
});

test("stitch shows the bag that came after it loaded", async () => {
  const items = [{ id: "a", name: "Hat", size: "One size", quantity: 1, price: 1000 }];
  const quote = async () => ({ subtotal: 1000, total: 1000 });
  const { rerender } = render(<StitchCheckoutScreen loading onQuote={quote} />);
  rerender(<StitchCheckoutScreen items={items} account={{ email: "jo@plainui.dev", name: "Jo", addresses: [], cards: [] }} onQuote={quote} />);
  expect(screen.queryByText("Your bag is empty")).toBeNull();
  expect((screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement).value).toBe("jo@plainui.dev");
});


"use client";

import { useRef } from "react";

import { PlainTile } from "@/components/blocks/plain-mark";
import { GlacierCheckoutScreen, type GlacierCheckoutScreenProps } from "@/components/screens/glacier-checkout-screen";
import { CUSTOMER, FIELDS, PRODUCTS, quoteFor, THINGS } from "@/docs/samples/glacier-checkout-screen";
import { SampleFields } from "@/docs/samples/payment-fields";
import { toast } from "@/components/ui/toast";

import { later, useViews } from "./shared";

const VIEWS = [
  { value: "once", label: "Bought once" },
  { value: "trial", label: "Trial and discount" },
  { value: "seats", label: "By seat" },
  { value: "open", label: "Pay what you want" },
  { value: "free", label: "Free" },
  { value: "usage", label: "By use" },
  { value: "company", label: "Company" },
  { value: "declined", label: "Declined" },
  { value: "waiting", label: "Waiting" },
  { value: "done", label: "Done" },
  { value: "customer", label: "Customer page" },
  { value: "trouble", label: "Bill not paid" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
];

const ME = { email: "jo@plainui.dev", name: "Jo Rivera", postcode: "10115", country: "DE" };
const PROPS: Record<string, Partial<GlacierCheckoutScreenProps>> = {
  once: { fields: FIELDS },
  company: { start: { ...ME, business: true, company: "Harbor Studio", taxId: "DE123456789", coupon: "ICE20" } },
  declined: { start: ME, defaultProblem: "declined" },
  waiting: { defaultView: "waiting", defaultOrderId: "1042" },
  done: { defaultView: "done", defaultOrderId: "1042" },
  customer: { defaultView: "customer" },
  trouble: { defaultView: "customer", customer: { ...CUSTOMER, subscriptions: [{ ...CUSTOMER.subscriptions[0], status: "past-due", owed: 1200, on: "2026-12-28" }] } },
  loading: { loading: true },
  error: { error: "The connection timed out. Nothing was charged." },
};

export default function GlacierCheckoutScreenDemo() {
  const { view, picked, picker } = useViews(VIEWS, "bottom-right");
  /* The first try of each visit is declined, so the refusal can be seen. The next one works. */
  const tries = useRef(0);
  const refuse = () => tries.current++ === 0 && view !== "declined" && { error: "Nothing was charged. Try another card, or try again.", problem: "declined" as const };
  const product = PRODUCTS[view] ?? PRODUCTS.once;
  return (
    <>
      <GlacierCheckoutScreen
        key={picked}
        appName="Plain UI"
        logo={<PlainTile className="size-6 bg-brand" />}
        product={product}
        customer={CUSTOMER}
        payment={(look) => <SampleFields look={look} height={40} />}
        onQuote={async (choice) => {
          await later(400);
          return quoteFor(product, choice);
        }}
        onPay={async (_, { confirming }) => {
          await later(700);
          if (product.price.kind !== "free") {
            const no = refuse();
            if (no) return no;
            confirming();
            await later(1200);
          }
          return { orderId: "1042" };
        }}
        onCheck={() => later()}
        onReady={async () => {
          await later(view === "waiting" ? 600_000 : view === "done" ? 0 : 1800);
          return THINGS;
        }}
        onChangeQuote={async (_, optionId) => {
          await later(400);
          return optionId === "studio"
            ? { lines: [{ label: "Faraway Studio, until January 12", amount: 1777 }, { label: "Unused Faraway Plus", amount: -735 }], dueToday: 1042, next: { amount: 2900, on: "2027-01-12" } }
            : { lines: [], dueToday: 0, next: { amount: 500, on: "2027-01-12" }, startsOn: "2027-01-12" };
        }}
        onChange={async ({ optionId }, { confirming }) => {
          await later(700);
          const plus = CUSTOMER.subscriptions[0];
          if (optionId !== "studio") return { subscription: plus };
          const no = refuse();
          if (no) return no;
          confirming();
          await later(1200);
          return { subscription: { ...plus, name: "Faraway Studio", amount: 2900, options: [{ id: "plus", name: "Faraway Plus", amount: 1200 }, plus.options![1]] } };
        }}
        onSettle={async (_, { confirming }) => {
          await later(700);
          const no = refuse();
          if (no) return no;
          confirming();
          await later(1200);
          return { subscription: CUSTOMER.subscriptions[0] };
        }}
        onCancel={() => later()}
        onResume={() => later()}
        onInvoice={() => later()}
        onNavigate={(href) => toast(`Your app opens ${href}`)}
        onRetry={() => toast("Trying again")}
        termsHref="/terms"
        privacyHref="/privacy"
        {...PROPS[view]}
      />
      {picker}
    </>
  );
}

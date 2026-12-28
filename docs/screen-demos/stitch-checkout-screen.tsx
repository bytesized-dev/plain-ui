"use client";

import { useRef } from "react";

import { PlainTile } from "@/components/blocks/plain-mark";
import { StitchCheckoutScreen, type StitchCheckoutScreenProps } from "@/components/screens/stitch-checkout-screen";
import { SampleFields } from "@/docs/samples/payment-fields";
import { ACCOUNT, ITEMS, JO, methodsFor, quoteFor, SHOPS, WAYS } from "@/docs/samples/stitch-checkout-screen";
import { toast } from "@/components/ui/toast";

import { Asked, later, useViews } from "./shared";

const VIEWS = [
  { value: "guest", label: "Guest" },
  { value: "delivery", label: "Delivery" },
  { value: "pickup", label: "Pick up" },
  { value: "payment", label: "Payment" },
  { value: "gift", label: "Paid with gift cards" },
  { value: "review", label: "Review" },
  { value: "account", label: "Signed in" },
  { value: "declined", label: "Declined" },
  { value: "refused", label: "Address refused" },
  { value: "placed", label: "Order placed" },
  { value: "empty", label: "Empty" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
];

const DELIVERED = { ...JO, methodId: "free" };
const PROPS: Record<string, Partial<StitchCheckoutScreenProps>> = {
  delivery: { defaultStep: "delivery", start: JO },
  pickup: { defaultStep: "delivery", start: { ...JO, pickup: true, shopId: "canal" } },
  payment: { defaultStep: "payment", start: { ...DELIVERED, giftCards: ["PLAIN1000"] } },
  gift: { defaultStep: "payment", start: { ...DELIVERED, giftCards: ["PLAIN5000"] } },
  review: { defaultStep: "review", start: { ...DELIVERED, promo: "WARM" } },
  account: { defaultStep: "delivery", account: ACCOUNT },
  declined: { defaultStep: "review", start: DELIVERED, defaultProblem: "declined" },
  refused: { defaultStep: "review", start: { ...DELIVERED, postcode: "99999" } },
  placed: { defaultView: "placed", defaultOrderId: "PL-30418", start: DELIVERED },
  empty: { items: [] },
  loading: { loading: true },
  error: { error: "The connection timed out. What you picked is safe." },
};

function StitchCheckoutScreenDemo() {
  const { view, picked, picker } = useViews(VIEWS, "bottom-right");
  /* The first try of each visit is declined, so the refusal can be seen. The next one works. */
  const tries = useRef(0);
  return (
    <>
      <StitchCheckoutScreen
        key={picked}
        appName="Plain UI"
        logo={<PlainTile className="size-[26px] bg-brand" />}
        items={ITEMS}
        shops={SHOPS}
        ways={WAYS}
        payment={(look) => <SampleFields look={look} height={48} />}
        onSignIn={() => toast("Your sign in page opens here")}
        onMethods={async ({ country }) => {
          await later(600);
          return methodsFor(country);
        }}
        onQuote={async (choice) => {
          await later(350);
          return quoteFor(choice);
        }}
        onPlace={async ({ address, payWith }, { confirming }) => {
          await later(700);
          if (address?.postcode === "99999") return { error: "There is no such postcode in New York", at: "postcode" };
          if (payWith && tries.current++ === 0 && view !== "declined") return { error: "Nothing was charged. Try another card, or try again.", problem: "declined" };
          if (payWith) {
            confirming();
            await later(1200);
          }
          return { orderId: "PL-30418" };
        }}
        onCheck={() => later()}
        onCreateAccount={() => later()}
        shopHref="/shop"
        orderHref="/orders/"
        onNavigate={(href) => toast(`Your app opens ${href}`)}
        onRetry={() => toast("Trying again")}
        {...PROPS[view]}
      />
      {picker}
    </>
  );
}

export default function StitchCheckoutScreenPreview() {
  return (
    <Asked>
      <StitchCheckoutScreenDemo />
    </Asked>
  );
}

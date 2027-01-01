"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

import { JOIN_BEFORE_BUYING } from "@/lib/accounts";
import { PRICE } from "@/lib/pricing";
import { HAS_SALE } from "@/lib/sale";
import { showsSale } from "@/lib/sale-shown";
import { note } from "@/lib/note";

import type { Plan } from "./api";
import { join, useWho } from "./who";

const joinToBuy = (plan: Plan, sale = showsSale()) => join({ title: "Join to unlock Pro", text: "Your license key waits in your account. Next is the checkout.", wish: { buy: plan, sale } });

/**
 * Leads to the checkout. A visitor joins first, in a window over the page. It is a form,
 * so it works before the page's code has loaded: the server then sends a visitor back here.
 */
export function BuyForm({ plan, className, children }: { plan: Plan; className?: string; children: React.ReactNode }) {
  const who = useWho();
  function submit(e: React.FormEvent<HTMLFormElement>) {
    if (!JOIN_BEFORE_BUYING || who !== "visitor") return note("checkout started", { plan });
    e.preventDefault();
    /* Safari does not focus a button that is pressed, and closing gives the focus back to it. */
    ((e.nativeEvent as SubmitEvent).submitter as HTMLElement | null)?.focus();
    joinToBuy(plan);
  }
  return (
    <form action="/api/buy" method="post" className={className} onSubmit={submit}>
      <input type="hidden" name="plan" value={plan} />
      {/* The price the page shows. SALE_SCRIPT keeps it true when the form is sent. */}
      <input type="hidden" name="sale" value={HAS_SALE ? "on" : "over"} />
      {JOIN_BEFORE_BUYING && <input type="hidden" name="needs" value="account" />}
      {children}
    </form>
  );
}

const WORDS: Record<string, string> = {
  failed: "The checkout didn't open. Nothing was charged. Try again in a minute.",
  busy: "Many checkouts were opened from your network. Nothing was charged. Try again in ten minutes.",
  ended: `The sale has ended, so paying once is now $${PRICE.full}. Nothing was charged.`,
  closed: "You can't buy this one right now.",
};

/** What someone sees who was sent back to the prices: why the checkout didn't open, or the window to join. */
export function BuyNotice() {
  const query = useSearchParams();
  const plan = query.get("join");
  /* The price they saw when they pressed the button, which can be over by now. */
  const saw = query.get("sale");
  useEffect(() => {
    if (plan !== "once" && plan !== "yearly") return;
    /* Loading the page again shouldn't open the window again. */
    window.history.replaceState(window.history.state, "", window.location.pathname);
    joinToBuy(plan, saw ? saw === "on" : undefined);
  }, [plan, saw]);
  const words = WORDS[query.get("buy") ?? ""];
  if (!words) return null;
  return (
    <p role="alert" className="mx-auto mb-6 w-fit rounded-card border border-line bg-surface px-5 py-3 text-center text-[15px] text-balance shadow-card">
      {words}
    </p>
  );
}

"use client";

import { PlainMark } from "@/components/blocks/plain-mark";
import { DuskBudgetScreen, type DuskBudgetProps } from "@/components/screens/dusk-budget-screen";
import { ACCOUNTS, CATEGORIES, FIXES, RECURRING, TODAY, TRANSACTIONS } from "@/docs/samples/dusk-budget-screen";
import { toast } from "@/components/ui/toast";

import { later, useViews } from "./shared";

const VIEWS = [
  { value: "main", label: "This month" },
  { value: "transactions", label: "Transactions" },
  { value: "one", label: "One transaction" },
  { value: "categories", label: "Categories" },
  { value: "category", label: "One category" },
  { value: "recurring", label: "Repeats" },
  { value: "accounts", label: "Accounts" },
  { value: "account", label: "One account" },
  { value: "empty", label: "First time" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
];

const STARTS: Record<string, DuskBudgetProps> = {
  transactions: { defaultPage: "transactions" },
  one: { defaultPage: "transactions", defaultOpen: TRANSACTIONS[0].id },
  categories: { defaultPage: "categories" },
  category: { defaultPage: "categories", defaultOpen: "eating" },
  recurring: { defaultPage: "recurring" },
  accounts: { defaultPage: "accounts" },
  account: { defaultPage: "accounts", defaultOpen: "card" },
  empty: { accounts: [], transactions: [], recurring: [], fixes: [] },
};

export default function DuskBudgetScreenDemo() {
  const { view, picked, picker } = useViews(VIEWS, "bottom-right");
  return (
    <>
      <DuskBudgetScreen
        key={picked}
        logo={<PlainMark className="size-6" />}
        accounts={ACCOUNTS}
        categories={CATEGORIES}
        transactions={TRANSACTIONS}
        recurring={RECURRING}
        fixes={FIXES}
        today={TODAY}
        loading={view === "loading"}
        error={view === "error" ? "Your accounts did not come through. Nothing is lost." : undefined}
        onRetry={() => toast("Your app loads the accounts again here")}
        onConnect={() => toast("Your app connects a bank here")}
        onChange={() => later(400)}
        onRule={() => later(400)}
        onDismiss={() => later(300)}
        onBudget={async (category) => {
          await later(500);
          /* The one thing that fails on purpose: the budget for rent. */
          if (category === "home") return { error: "Rent and home is shared with Sam, so only Sam can change it." };
        }}
        {...STARTS[view]}
      />
      {picker}
    </>
  );
}

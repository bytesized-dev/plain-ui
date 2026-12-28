"use client";

import { useState } from "react";

import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";

export default function MoneyInputDemo() {
  const [amount, setAmount] = useState<number | null>(125050);
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <Label htmlFor="money-amount">Amount in dollars</Label>
      <MoneyInput id="money-amount" value={amount} onValueChange={setAmount} currency="USD" />
      <p className="text-[13px] text-ink-2">Your app gets {amount === null ? "null" : `${amount} cents`}.</p>
    </div>
  );
}

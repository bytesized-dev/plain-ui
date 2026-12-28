"use client"

import { useState } from "react"

import { formatMoney } from "@/lib/money-tools"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { MoneyInput } from "@/components/ui/money-input"

export function WithLimit() {
  const balance = 240000
  const [amount, setAmount] = useState<number | null>(265000)
  const over = amount !== null && amount > balance

  return (
    <Field data-invalid={over} className="w-full max-w-xs">
      <FieldLabel htmlFor="limit-amount">How much</FieldLabel>
      <MoneyInput
        id="limit-amount"
        value={amount}
        onValueChange={setAmount}
        aria-invalid={over}
        aria-describedby={over ? "limit-error" : undefined}
      />
      {over && <FieldError id="limit-error">You have {formatMoney(balance, "USD")}. Send that much or less.</FieldError>}
    </Field>
  )
}

export function LargeAmount() {
  const [amount, setAmount] = useState<number | null>(null)

  return (
    <div className="grid justify-items-center gap-4">
      <label className="flex max-w-full items-baseline text-[44px] leading-none font-semibold">
        <span className="sr-only">Amount in dollars</span>
        <span aria-hidden>$</span>
        <MoneyInput bare trim value={amount} onValueChange={setAmount} />
      </label>
      <div className="flex gap-2">
        {[2000, 5000, 10000].map((quick) => (
          <Button key={quick} type="button" size="sm" variant="secondary" onClick={() => setAmount(quick)}>
            {formatMoney(quick, "USD", { round: true })}
          </Button>
        ))}
      </div>
    </div>
  )
}

export function OtherUnits() {
  const [yen, setYen] = useState<number | null>(48000)
  const [shares, setShares] = useState<number | null>(12500)

  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="unit-yen">Yen, no decimals</Label>
        <MoneyInput id="unit-yen" currency="JPY" value={yen} onValueChange={setYen} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="unit-shares">Shares, four decimals</Label>
        <MoneyInput id="unit-shares" digits={4} trim value={shares} onValueChange={setShares} />
      </div>
    </div>
  )
}

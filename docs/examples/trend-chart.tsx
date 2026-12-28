"use client"

import { useState } from "react"

import { formatMoney } from "@/lib/money-tools"
import { TrendChart } from "@/components/ui/trend-chart"

export function FollowsTheNumber() {
  const days = Array.from({ length: 30 }, (_, n) => `Day ${n + 1}`)
  const balance = days.map((_, n) => 820000 + n * 9100 + Math.round(Math.sin(n / 2.4) * 42000))
  const [at, setAt] = useState<number | null>(null)

  return (
    <div className="grid w-full max-w-md gap-3">
      <div>
        <p className="text-[24px] leading-tight font-semibold tabular-nums">{formatMoney(balance[at ?? 29], "USD")}</p>
        <p className="text-[13px] text-ink-2">{at === null ? "Today" : days[at]}</p>
      </div>
      <TrendChart
        className="h-36"
        label="Balance over 30 days"
        labels={days}
        lines={[{ name: "Balance", values: balance, area: true }]}
        format={(value) => formatMoney(value, "USD")}
        curve="smooth"
        tooltip={false}
        onAtChange={setAt}
      />
    </div>
  )
}

export function AgainstAPlan() {
  const days = Array.from({ length: 31 }, (_, n) => `Dec ${n + 1}`)
  const spent = days.map((_, n) => (n > 17 ? null : Math.round(4200 * (n + 1) + Math.sin(n) * 5200)))
  const plan = days.map((_, n) => Math.round((150000 / 30) * n))

  return (
    <TrendChart
      className="h-48 max-w-md"
      label="Spent this month against the plan"
      labels={days}
      lines={[
        { name: "Plan", values: plan, color: "var(--ink-3)", dashed: true },
        { name: "Spent", values: spent },
      ]}
      format={(value) => formatMoney(value, "USD", { round: true })}
      min={0}
      guides={3}
      ticks={4}
    />
  )
}

export function HeldValues() {
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

  return (
    <TrendChart
      className="h-40 max-w-md"
      label="Monthly price"
      labels={months}
      lines={[{ name: "Price", values: [900, 900, 1200, 1200, 1200, 1500], area: true }]}
      format={(value) => formatMoney(value, "USD")}
      curve="step"
      min={0}
      ticks={6}
    />
  )
}

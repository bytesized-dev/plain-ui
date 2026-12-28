"use client"

import { money } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/icons/check"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyTag } from "@/components/parley/ui/tag"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ParleyCycle = "monthly" | "yearly"
type ParleyPlan = {
  id: string
  name: string
  about: string
  /** For a month and for a whole year, in cents. */
  price: { monthly: number; yearly: number }
  /** The price is for each person. */
  perSeat?: boolean
  features: string[]
  /** The one you suggest. */
  suggested?: boolean
}

/** What a plan costs for a month, also when it is paid for a year. */
const monthlyPrice = (plan: ParleyPlan, cycle: ParleyCycle) => (cycle === "yearly" ? Math.round(plan.price.yearly / 12) : plan.price.monthly)
const price = (cents: number) => money(cents, "USD", { minimumFractionDigits: cents % 100 ? 2 : 0 })

/** The plans side by side, by month or by year. */
function ParleyPlans({ plans, current, currentCycle, cycle, onCycleChange, onPick, className }: { plans: ParleyPlan[]; /** The id of the plan they have. */ current?: string; /** How they pay for it now, so they can change to the other. */ currentCycle?: ParleyCycle; cycle: ParleyCycle; onCycleChange: (cycle: ParleyCycle) => void; onPick: (plan: ParleyPlan) => void; className?: string }) {
  const now = plans.findIndex((plan) => plan.id === current)
  return (
    <div className={cn("grid justify-items-center gap-7", className)}>
      <ToggleGroup type="single" value={cycle} aria-label="Pay by" onValueChange={(next) => next && onCycleChange(next as ParleyCycle)}>
        <ToggleGroupItem value="monthly" className="px-5">By month</ToggleGroupItem>
        <ToggleGroupItem value="yearly" className="px-5">By year</ToggleGroupItem>
      </ToggleGroup>
      <ul className="grid w-full gap-4 md:grid-cols-3">
        {plans.map((plan, n) => {
          const month = monthlyPrice(plan, cycle)
          const has = plan.id === current
          const mine = has && (!currentCycle || currentCycle === cycle || plan.price.monthly === 0)
          return (
            <li key={plan.id} className={cn("flex min-w-0 flex-col gap-5 rounded-(--card-radius) border border-line p-6", plan.suggested && "border-brand bg-(--tint)")}>
              <div className="grid gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[22px] font-medium">{plan.name}</h2>
                  {plan.suggested && !has && <ParleyTag className="bg-brand text-(--brand-ink)">Suggested</ParleyTag>}
                </div>
                <p>
                  <span className="text-[34px] leading-none font-medium tracking-[-0.03em] tabular-nums">{price(month)}</span>
                  <span className="ms-2 text-[13.5px] text-ink-2">{plan.perSeat ? "for each person a month" : "a month"}</span>
                </p>
                <p className="min-h-10 text-ink-2">{cycle === "yearly" && month > 0 ? `${price(plan.price.yearly)} for the year${plan.perSeat ? ", for each person" : ""}. ` : ""}{plan.about}</p>
              </div>
              <ParleyButton type="button" size="lg" kind={(plan.suggested && !has) || n > now ? "solid" : "outline"} aria-disabled={mine || undefined} onClick={() => !mine && onPick(plan)} className="w-full text-[15px]">
                {mine ? "Your plan" : has ? `Pay by the ${cycle === "yearly" ? "year" : "month"}` : n > now ? `Get ${plan.name}` : `Change to ${plan.name}`}
              </ParleyButton>
              <ul className="grid gap-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 leading-snug">
                    <CheckIcon aria-hidden play="none" className="mt-0.5 size-4 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export { ParleyPlans, monthlyPrice, price, type ParleyCycle, type ParleyPlan }

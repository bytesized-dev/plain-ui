"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { switchPlan } from "@/lib/form-team"
import { PaymentProblem, usePay, type PayAnswer, type Payment } from "@/components/blocks/payment-slot"
import type { ParleyBillingInfo } from "@/components/parley/blocks/billing"
import { price, type ParleyCycle, type ParleyPlan } from "@/components/parley/blocks/plans"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChoice } from "@/components/parley/ui/chips"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { FieldError } from "@/components/ui/field"

type ParleyPlanOrder = { plan: string; cycle: ParleyCycle; seats: number; /** What the person saw that is due today, in cents. */ due: number }

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" })
const MOST = 500

/**
 * Goes from one paid plan to another with the card that is there. It says what is due today, and what
 * starts later. Work the sums out again on your server, with `switchPlan`.
 */
function ParleyPlanChange({ plans, billing, seats: had, people, start, onPay, onCheck, onHold }: {
  /** The plans that cost something. */
  plans: ParleyPlan[]
  billing: ParleyBillingInfo
  /** The seats they pay for now. */
  seats: number
  /** Who is in the workspace, invites too. */
  people: number
  /** What was picked on the way here. */
  start?: Partial<ParleyPlanOrder>
  onPay: (order: ParleyPlanOrder, payment: Payment) => PayAnswer | Promise<PayAnswer>
  /** Asks what became of a payment whose answer was lost. */
  onCheck?: (key: string) => SaveAnswer
  onHold?: (hold: boolean) => void
}) {
  const [id, setId] = React.useState(start?.plan ?? billing.plan)
  const [cycle, setCycle] = React.useState<ParleyCycle>(start?.cycle ?? billing.cycle)
  const [seats, setSeats] = React.useState(Math.max(had, people))
  const pay = usePay<ParleyPlanOrder>({ onPay, onCheck })
  React.useLayoutEffect(() => onHold?.(pay.holds), [onHold, pay.holds])
  const plan = plans.find((one) => one.id === id) ?? plans[0]
  const now = plans.find((one) => one.id === billing.plan)
  const count = plan.perSeat ? seats : 1
  const amount = plan.price[cycle] * count
  const same = plan.id === billing.plan && cycle === billing.cycle && (!plan.perSeat || seats === had)
  const few = !!plan.perSeat && seats < people
  const { starts, credit, due, nextAt } = switchPlan({ amount: billing.amount ?? 0, cycle: billing.cycle, renewsAt: billing.renewsAt ?? new Date().toISOString() }, { amount, cycle })
  const lost = pay.state === "unknown"
  const free = <T,>(set: (value: T) => void) => (value: T) => {
    if (pay.busy || pay.holds) return
    pay.clear()
    set(value)
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (pay.busy || pay.holds || same) return
        if (few) return event.currentTarget.querySelector<HTMLInputElement>("[name=seats]")?.focus()
        void pay.pay({ plan: plan.id, cycle, seats: count, due })
      }}
      className="grid items-start gap-8 md:grid-cols-[1fr_340px] md:gap-12"
    >
      <div inert={lost} className="grid gap-7">
        <section className="grid gap-3">
          <h2 className="text-[17px] font-medium">Plan</h2>
          <ParleyChoice label="Plan" value={plan.id} onValueChange={free(setId)} chips={plans.map((one) => ({ id: one.id, label: one.id === billing.plan ? `${one.name}, your plan` : one.name, hint: `${price(one.price[cycle])} a ${cycle === "yearly" ? "year" : "month"}${one.perSeat ? " for each person" : ""}` }))} className="grid sm:grid-cols-2" />
        </section>
        <section className="grid gap-3">
          <h2 className="text-[17px] font-medium">Pay by</h2>
          <ParleyChoice label="Pay by" value={cycle} onValueChange={free((next) => setCycle(next as ParleyCycle))} chips={[{ id: "monthly", label: "Month" }, { id: "yearly", label: "Year", hint: `Saves ${price((plan.price.monthly * 12 - plan.price.yearly) * count)}` }]} className="grid sm:grid-cols-2" />
        </section>
        {plan.perSeat ? (
          <section className="grid gap-3">
            <h2 className="text-[17px] font-medium">People</h2>
            <ParleyField
              label="Seats"
              name="seats"
              type="number"
              inputMode="numeric"
              min={people}
              max={MOST}
              value={seats || ""}
              error={few ? `Take ${people} or more, or remove someone first.` : undefined}
              hint={`${people} ${people === 1 ? "is" : "are"} in use now.`}
              onChange={(event) => free(setSeats)(Math.min(MOST, Math.floor(Number(event.target.value)) || 0))}
              className="max-w-40"
            />
          </section>
        ) : people > 1 ? (
          <ParleyNotice tone="warn" title={`${plan.name} is for one person`}>The other {people - 1} can&apos;t come in any more once it starts. Their forms and comments stay.</ParleyNotice>
        ) : null}
      </div>
      <aside aria-label="What changes" className="grid gap-4 rounded-(--card-radius) bg-fill p-6 md:sticky md:top-6">
        <h2 className="text-[17px] font-medium">{same ? "Nothing changes yet" : now && now.id !== plan.id ? `${now.name} to ${plan.name}` : plan.name}</h2>
        {same ? (
          <p className="text-ink-2">Pick another plan, another way to pay or more seats.</p>
        ) : (
          <dl aria-live="polite" className="grid gap-2.5 [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&_dd]:shrink-0 [&_dd]:tabular-nums">
            <div>
              <dt className="text-ink-2">{plan.name}{plan.perSeat && `, ${count} ${count === 1 ? "person" : "people"}`}, one {cycle === "yearly" ? "year" : "month"}</dt>
              <dd>{price(amount)}</dd>
            </div>
            {credit > 0 && (
              <div className="text-ok-ink">
                <dt>Left of what you paid</dt>
                <dd>-{price(credit)}</dd>
              </div>
            )}
            <div className="border-t border-line pt-3 text-[16px] font-medium">
              <dt>To pay today</dt>
              <dd>{price(due)}</dd>
            </div>
          </dl>
        )}
        {!same && <p className="text-[13.5px] text-ink-2">{starts === "later" ? `It starts on ${day.format(new Date(nextAt))}, because you paid until then. You keep what you have until that day.` : `It starts right away. The next payment is ${price(amount)} on ${day.format(new Date(nextAt))}.`}</p>}
        <FieldError>{pay.state === "failed" && pay.problem?.help}</FieldError>
        {pay.state !== "failed" && <PaymentProblem pay={pay} />}
        {!lost && (
          <ParleyButton type="submit" size="lg" pending={pay.busy} disabled={same} className="w-full">
            {same ? "Pick what changes" : pay.busy ? "One moment" : due > 0 ? `Pay ${price(due)}` : "Change it"}
          </ParleyButton>
        )}
        {billing.card && due > 0 && !same && <p className="text-[13px] text-ink-2">From your {billing.card.brand} that ends in {billing.card.last4}.</p>}
      </aside>
    </form>
  )
}

export { ParleyPlanChange, type ParleyPlanOrder }

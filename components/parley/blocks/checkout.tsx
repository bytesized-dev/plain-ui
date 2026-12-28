"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { LockIcon } from "@/components/icons/lock"
import { PaymentProblem, usePay, type Payment } from "@/components/blocks/payment-slot"
import { useCard, type ParleyCard } from "@/components/parley/blocks/card"
import { price, type ParleyCycle, type ParleyPlan } from "@/components/parley/blocks/plans"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChoice } from "@/components/parley/ui/chips"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { FieldError } from "@/components/ui/field"

type ParleyOrder = { plan: string; cycle: ParleyCycle; seats: number; card: ParleyCard }

/** Puts another card on the plan, without paying again. */
function ParleyCardDialog({ open, onOpenChange, onCard }: { open: boolean; onOpenChange: (open: boolean) => void; onCard: (card: ParleyCard) => SaveAnswer }) {
  /* Opened again it is empty. */
  return <CardForm key={String(open)} open={open} onOpenChange={onOpenChange} onCard={onCard} />
}

function CardForm({ open, onOpenChange, onCard }: React.ComponentProps<typeof ParleyCardDialog>) {
  const root = React.useRef<HTMLDivElement>(null)
  const { card, check, fields } = useCard(root)
  return (
    <ParleyFormDialog open={open} onOpenChange={onOpenChange} title="Change your card" description="The next payment is taken from it. Nothing is charged now." submit="Use this card" onSubmit={() => (check() ? onCard(card) : { error: "Look at the marked fields." })}>
      <div ref={root} className="grid gap-4">{fields}</div>
    </ParleyFormDialog>
  )
}

/*
 * Pays for a plan, with what it costs beside the form. The card goes to `onPay`
 * and nowhere else. Before you take real money, put the fields of your payment
 * provider in place of these four, so a card number never reaches your server.
 *
 * `onPay` throws when nobody knows if it was paid. The page says so, and sends
 * the same order again with the same `payment.key`.
 */
function ParleyCheckout({ plan, cycle, onCycleChange, seats = 1, minSeats = 1, onSeatsChange, onPay, onCheck, onHold, note, className }: { plan: ParleyPlan; cycle: ParleyCycle; onCycleChange: (cycle: ParleyCycle) => void; seats?: number; /** The people who are in already. */ minSeats?: number; onSeatsChange?: (seats: number) => void; onPay: (order: ParleyOrder, payment: Payment) => SaveAnswer; /** Asks what became of a payment whose answer was lost. Answers like onPay. */ onCheck?: (key: string) => SaveAnswer; /** True while they must not leave: money moves, or nobody knows if it did. */ onHold?: (hold: boolean) => void; note?: React.ReactNode; className?: string }) {
  const pay = usePay<ParleyOrder>({ onPay, onCheck })
  const lost = pay.state === "unknown"
  const [few, setFew] = React.useState(false)
  const form = React.useRef<HTMLFormElement>(null)
  const { card, check, fields } = useCard(form)
  const count = plan.perSeat ? seats : 1
  const total = plan.price[cycle] * count
  const saved = (plan.price.monthly * 12 - plan.price.yearly) * count

  React.useLayoutEffect(() => onHold?.(pay.holds), [onHold, pay.holds])

  function send(event: React.FormEvent) {
    event.preventDefault()
    if (pay.busy || pay.holds) return
    pay.clear()
    /* Enter sends the form before the field is left, so the seats are looked at here too. */
    if (plan.perSeat && seats < Math.max(1, minSeats)) {
      setFew(true)
      return form.current?.querySelector<HTMLInputElement>('[name="seats"]')?.focus()
    }
    if (check()) void pay.pay({ plan: plan.id, cycle, seats: count, card })
  }

  return (
    <form ref={form} noValidate method="post" onSubmit={send} className={cn("grid items-start gap-8 md:grid-cols-[1fr_340px] md:gap-12", className)}>
      <div inert={lost} className="grid gap-7">
        <section className="grid gap-3">
          <h2 className="text-[17px] font-medium">Pay by</h2>
          <ParleyChoice
            label="Pay by"
            value={cycle}
            onValueChange={(next) => !pay.holds && onCycleChange(next as ParleyCycle)}
            chips={[
              { id: "monthly", label: "Month", hint: price(plan.price.monthly) },
              { id: "yearly", label: "Year", hint: `${price(plan.price.yearly)}, saves ${price(plan.price.monthly * 12 - plan.price.yearly)}` },
            ]}
            className="grid sm:grid-cols-2"
          />
        </section>
        {plan.perSeat && onSeatsChange && (
          <section className="grid gap-3">
            <h2 className="text-[17px] font-medium">People</h2>
            <ParleyField
              label="Seats"
              name="seats"
              error={few && seats < Math.max(1, minSeats) ? `Take ${Math.max(1, minSeats)} or more.` : undefined}
              type="number"
              inputMode="numeric"
              min={minSeats}
              max={500}
              value={seats || ""}
              hint={minSeats > 1 ? `${minSeats} are in use now.` : "You can add more at any time."}
              onChange={(event) => !pay.holds && onSeatsChange(Math.min(500, Math.floor(Number(event.target.value)) || 0))}
              onBlur={() => seats < Math.max(1, minSeats) && onSeatsChange(Math.max(1, minSeats))}
              className="max-w-40"
            />
          </section>
        )}
        <section className="grid gap-4">
          <h2 className="text-[17px] font-medium">Card</h2>
          {fields}
        </section>
      </div>
      <aside aria-label="What you pay" className="grid gap-4 rounded-(--card-radius) bg-fill p-6 md:sticky md:top-6">
        <h2 className="text-[17px] font-medium">{plan.name}</h2>
        <dl className="grid gap-2.5 [&>div]:flex [&>div]:justify-between [&>div]:gap-3">
          <div>
            <dt className="text-ink-2">{plan.perSeat ? `${count} ${count === 1 ? "person" : "people"}` : "One person"}, {cycle === "yearly" ? "one year" : "one month"}</dt>
            <dd className="tabular-nums">{price(total)}</dd>
          </div>
          {cycle === "yearly" && saved > 0 && (
            <div className="text-ok-ink">
              <dt>You save</dt>
              <dd className="tabular-nums">{price(saved)}</dd>
            </div>
          )}
          <div className="border-t border-line pt-3 text-[16px] font-medium">
            <dt>To pay today</dt>
            <dd className="tabular-nums">{price(total)}</dd>
          </div>
        </dl>
        <FieldError>{pay.state === "failed" && pay.problem?.help}</FieldError>
        {pay.state !== "failed" && <PaymentProblem pay={pay} />}
        {!lost && <ParleyButton type="submit" size="lg" pending={pay.busy} className="w-full">{pay.busy ? "Paying" : `Pay ${price(total)}`}</ParleyButton>}
        <p className="flex gap-2 text-[13px] leading-snug text-ink-2">
          <LockIcon aria-hidden play="none" className="mt-0.5 size-3.5 shrink-0" />
          It renews every {cycle === "yearly" ? "year" : "month"} until you cancel, which takes one click in the settings.
        </p>
        {note}
      </aside>
    </form>
  )
}

export { ParleyCardDialog, ParleyCheckout, type ParleyOrder }

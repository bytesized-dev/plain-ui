"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { PLANS, PLAN_QUESTIONS } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import type { ParleyCycle } from "@/components/parley/blocks/plans"
import { ParleyCheckoutScreen } from "@/components/parley/screens/checkout-screen"
import { ParleyPlansScreen } from "@/components/parley/screens/plans-screen"

function PlansPage() {
  const { data } = useParley()
  const router = useRouter()
  const [cycle, setCycle] = React.useState<ParleyCycle>(data?.billing.cycle ?? "monthly")
  if (!data) return null
  const go = (href: string) => router.push(href)
  return (
    <ParleyPlansScreen
      title="Pick a plan for your forms"
      plans={PLANS}
      current={data.billing.plan}
      currentCycle={data.billing.cycle}
      cycle={cycle}
      onCycleChange={setCycle}
      closeHref={paths.home}
      onNavigate={go}
      questions={PLAN_QUESTIONS}
      /* Going back to Free is cancelling. Someone who pays has a card already. */
      onPick={(plan) => go(plan.price.monthly === 0 ? paths.cancelPlan : data.billing.renewsAt ? paths.changePlan(plan.id, cycle) : paths.checkout(plan.id, cycle))}
    />
  )
}

/** Another plan or another way to pay is a new form. */
function CheckoutPage() {
  return <Checkout key={useSearchParams().toString()} />
}

function Checkout() {
  const { data, store } = useParley()
  const router = useRouter()
  const search = useSearchParams()
  const plan = PLANS.find((one) => one.id === search.get("plan") && one.price.monthly > 0) ?? PLANS[1]
  const [cycle, setCycle] = React.useState<ParleyCycle>(search.get("cycle") === "yearly" ? "yearly" : "monthly")
  const people = data?.members.length ?? 1
  const [seats, setSeats] = React.useState(Math.max(people, data?.usage.seats ?? 1, 2))
  const [paid, setPaid] = React.useState<{ title: string; text: string }>()
  /* Next can keep this page. It does not open on the last payment the next time. */
  React.useLayoutEffect(() => () => setPaid(undefined), [])
  if (!data) return null
  return (
    <ParleyCheckoutScreen
      plan={plan}
      cycle={cycle}
      onCycleChange={setCycle}
      seats={seats}
      minSeats={people}
      onSeatsChange={setSeats}
      backHref={paths.plans}
      doneHref={paths.home}
      onNavigate={(href) => router.push(href)}
      paid={paid}
      note={<p className="text-[13px] leading-snug text-ink-2">This is a sample, so nothing is charged. Use 4242 4242 4242 4242, or 4000 0000 0000 0002 for a card that is refused.</p>}
      onPay={async (order, payment) => {
        const answer = await store.pay(order, payment.key)
        if (problemIn(answer)) return answer
        setPaid({ title: `You are on ${plan.name}`, text: `The invoice is in the settings, under Plan and billing. ${plan.perSeat ? "You can invite people right away." : "Your new limits work right away."}` })
      }}
    />
  )
}

export { CheckoutPage, PlansPage }

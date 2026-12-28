"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { LEAVING, PLAN_LIMITS, PLANS } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyAlonePage } from "@/components/parley/blocks/page"
import { price } from "@/components/parley/blocks/plans"
import { ParleyCancelPlanScreen } from "@/components/parley/screens/cancel-plan-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" })

function CancelPlanPage() {
  const { data, store } = useParley()
  const router = useRouter()
  const [done, setDone] = React.useState<{ title: string; text: string }>()
  React.useLayoutEffect(() => () => setDone(undefined), [])
  if (!data) return null
  const { billing, members, keys, addresses = [], usage } = data
  const go = (href: string) => router.push(href)
  if (!done && (!billing.renewsAt || billing.ending))
    return (
      <ParleyAlonePage narrow title="Cancel the plan" back="Plan and billing" backHref={paths.settings("billing")} onNavigate={go}>
        <ParleyEmpty title={billing.ending ? "Your plan is cancelled already" : "There is nothing to cancel"} action={<ParleyButton kind="outline" onClick={() => go(paths.settings("billing"))}>Back to the settings</ParleyButton>}>
          {billing.ending ? "You keep it until the day you paid to." : "You are on Free, which costs nothing."}
        </ParleyEmpty>
      </ParleyAlonePage>
    )
  const plan = PLANS.find((one) => one.id === billing.plan) ?? PLANS[0]
  const until = day.format(new Date(billing.renewsAt!))
  const others = members.length - 1
  /* A paid plan that costs less than they pay now. */
  const smaller = PLANS.find((one) => !one.perSeat && one.price.monthly > 0 && one.id !== plan.id && one.price[billing.cycle] < (billing.amount ?? 0))
  return (
    <ParleyCancelPlanScreen
      planName={plan.name}
      until={until}
      reasons={LEAVING}
      loses={[
        `${PLAN_LIMITS[plan.id].toLocaleString("en-US")} answers a month become ${PLAN_LIMITS.free}. You had ${usage.answers.used.toLocaleString("en-US")} this month.`,
        ...(others > 0 ? [`${others === 1 ? "The other person" : `The ${others} other people`} in your workspace can't come in any more.`] : []),
        "Our name is under your forms again.",
        ...(addresses.length ? [`${addresses[0].host} stops, and the links go back to your usual address.`] : []),
        ...(keys.length ? ["Programs that use your access keys stop."] : []),
      ]}
      offer={smaller && { title: `${smaller.name} costs ${price(smaller.price[billing.cycle])} a ${billing.cycle === "yearly" ? "year" : "month"}`, text: `It has ${PLAN_LIMITS[smaller.id].toLocaleString("en-US")} answers a month, for one person. You pay ${price(billing.amount ?? 0)} now.`, action: "Look at it", href: paths.changePlan(smaller.id, billing.cycle) }}
      keepHref={paths.settings("billing")}
      done={done}
      onNavigate={go}
      onCancel={async (why) => {
        const answer = await store.cancelPlan(true, why)
        if (problemIn(answer)) return answer
        setDone({ title: `${plan.name} ends on ${until}`, text: "Nothing changes until then, and you can take it back in the settings." })
      }}
    />
  )
}

export { CancelPlanPage }

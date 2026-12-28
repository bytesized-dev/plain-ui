"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { PLANS } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyAlonePage } from "@/components/parley/blocks/page"
import { ParleyChangePlanScreen } from "@/components/parley/screens/change-plan-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

const PAID = PLANS.filter((one) => one.price.monthly > 0)
const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" })

/** Another plan in the address is a new start. */
function ChangePlanPage() {
  return <Change key={useSearchParams().toString()} />
}

function Change() {
  const { data, store } = useParley()
  const router = useRouter()
  const search = useSearchParams()
  const [done, setDone] = React.useState<{ title: string; text: string }>()
  /* Next can keep this page. It does not open on the last change the next time. */
  React.useLayoutEffect(() => () => setDone(undefined), [])
  if (!data) return null
  const { billing, usage, members } = data
  const go = (href: string) => router.push(href)
  if (!billing.renewsAt)
    return (
      <ParleyAlonePage title="Change your plan" back="All plans" backHref={paths.plans} onNavigate={go}>
        <ParleyEmpty title="You pay nothing yet" action={<ParleyButton onClick={() => go(paths.plans)}>See the plans</ParleyButton>}>Pick a plan first. You can change it here later.</ParleyEmpty>
      </ParleyAlonePage>
    )
  const cycle = search.get("cycle")
  return (
    <ParleyChangePlanScreen
      plans={PAID}
      billing={billing}
      seats={usage.seats}
      people={members.length}
      start={{ plan: PAID.find((one) => one.id === search.get("plan"))?.id, cycle: cycle === "yearly" || cycle === "monthly" ? cycle : undefined }}
      done={done}
      backHref={paths.plans}
      doneHref={paths.settings("billing")}
      onNavigate={go}
      onPay={async (order, payment) => {
        const answer = await store.changePlan(order, payment.key)
        if (problemIn(answer)) return answer
        const { next } = store.get().data!.billing
        const name = PLANS.find((one) => one.id === order.plan)!.name
        setDone(next ? { title: "Your change is planned", text: `You go to ${name} on ${day.format(new Date(billing.renewsAt!))}. Until then you keep what you have.` } : { title: `You are on ${name}`, text: "Your new limits work right away, and the invoice is under Plan and billing." })
      }}
    />
  )
}

export { ChangePlanPage }

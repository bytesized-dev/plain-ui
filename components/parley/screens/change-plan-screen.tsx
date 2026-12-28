"use client"

import * as React from "react"

import { ParleyAlonePage, ParleyDonePage } from "@/components/parley/blocks/page"
import { ParleyPlanChange } from "@/components/parley/blocks/plan-change"

/** Another plan for someone who pays already. With `done` it is the last page. */
function ParleyChangePlanScreen({ done, backHref, doneHref, onNavigate, ...change }: Omit<React.ComponentProps<typeof ParleyPlanChange>, "onHold"> & { /** Said once it worked. */ done?: { title: string; text: string }; backHref: string; doneHref: string; onNavigate?: (href: string) => void }) {
  /* Leaving would forget a payment that nobody knows the end of. */
  const [held, setHeld] = React.useState(false)
  if (done) return <ParleyDonePage {...done} href={doneHref} action="Go to your plan" onNavigate={onNavigate} />
  return (
    <ParleyAlonePage title="Change your plan" back="All plans" backHref={backHref} held={held} onNavigate={onNavigate}>
      <ParleyPlanChange {...change} onHold={setHeld} />
    </ParleyAlonePage>
  )
}

export { ParleyChangePlanScreen }

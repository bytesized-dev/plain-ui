"use client"

import * as React from "react"

import { ParleyAlonePage, ParleyDonePage } from "@/components/parley/blocks/page"
import { ParleyPlanCancel } from "@/components/parley/blocks/plan-cancel"

/** Stops the plan. With `done` it is the last page. */
function ParleyCancelPlanScreen({ done, ...cancel }: React.ComponentProps<typeof ParleyPlanCancel> & { done?: { title: string; text: string } }) {
  if (done) return <ParleyDonePage {...done} href={cancel.keepHref} action="Back to the settings" onNavigate={cancel.onNavigate} />
  return (
    <ParleyAlonePage narrow title={`Cancel ${cancel.planName}`} back="Plan and billing" backHref={cancel.keepHref} onNavigate={cancel.onNavigate}>
      <ParleyPlanCancel {...cancel} />
    </ParleyAlonePage>
  )
}

export { ParleyCancelPlanScreen }

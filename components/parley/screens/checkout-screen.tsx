"use client"

import * as React from "react"

import { ParleyCheckout } from "@/components/parley/blocks/checkout"
import { ParleyAlonePage, ParleyDonePage } from "@/components/parley/blocks/page"

/** Pays for a plan. With `paid` it is the last page, which says what changed. */
function ParleyCheckoutScreen({ paid, backHref, doneHref, onNavigate, ...checkout }: Omit<React.ComponentProps<typeof ParleyCheckout>, "className" | "onHold"> & { /** Said once the payment went through, such as "You are on Team". */ paid?: { title: string; text: string }; backHref: string; doneHref: string; onNavigate?: (href: string) => void }) {
  /* Leaving would forget a payment that nobody knows the end of. */
  const [held, setHeld] = React.useState(false)
  if (paid) return <ParleyDonePage {...paid} href={doneHref} action="Go to your forms" onNavigate={onNavigate} />
  return (
    <ParleyAlonePage title={`Get ${checkout.plan.name}`} back="All plans" backHref={backHref} held={held} onNavigate={onNavigate}>
      <ParleyCheckout {...checkout} onHold={setHeld} />
    </ParleyAlonePage>
  )
}

export { ParleyCheckoutScreen }

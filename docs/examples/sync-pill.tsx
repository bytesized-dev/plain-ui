"use client"

import { SyncPill } from "@/components/ui/sync-pill"

export function OneChange() {
  return (
    <SyncPill online={false} changes={[{ id: "1", name: "Opening hours", what: "Closed on Monday" }]} onSend={() => {}} />
  )
}

export function SendFails() {
  return (
    <SyncPill online changes={[{ id: "1", name: "Ash bowl", what: "New price" }]} onSend={async () => ({ error: "Someone else changed this price first." })} />
  )
}

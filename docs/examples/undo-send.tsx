"use client"

import { UndoSend } from "@/components/ui/undo-send"

export function TenSeconds() {
  return (
    <UndoSend seconds={10} onSend={() => {}} labels={{ send: "Post", sent: "Posted" }} />
  )
}

export function SendFails() {
  return (
    <UndoSend seconds={2} onSend={async () => ({ error: "You are offline. It is still a draft." })} />
  )
}

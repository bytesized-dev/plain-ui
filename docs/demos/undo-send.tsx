"use client"

import { UndoSend } from "@/components/ui/undo-send"

export default function UndoSendDemo() {
  return (
    <UndoSend onSend={() => new Promise<void>((done) => setTimeout(done, 150))} />
  )
}

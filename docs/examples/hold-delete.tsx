"use client"

import { HoldDelete } from "@/components/ui/hold-delete"

export function LongerHold() {
  return (
    <HoldDelete
      hold={1500}
      items={[
        { id: "1", name: "Production key", detail: "Used today" },
        { id: "2", name: "Test key", detail: "Used in March" },
      ]}
      onDelete={() => {}}
    />
  )
}

export function DeleteFails() {
  return (
    <HoldDelete items={[{ id: "1", name: "Invoice 2041.pdf", detail: "84 KB" }]} onDelete={async () => ({ error: "This file is part of an open order." })} />
  )
}

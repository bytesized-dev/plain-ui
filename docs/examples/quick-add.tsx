"use client"

import { CalendarIcon } from "@/components/icons/calendar"
import { CheckIcon } from "@/components/icons/check"
import { FileTextIcon } from "@/components/icons/file-text"
import { QuickAdd } from "@/components/ui/quick-add"

export function TwoKinds() {
  return (
    <QuickAdd
      kinds={[
        { id: "task", name: "Task", icon: <CheckIcon />, placeholder: "Call the printer" },
        { id: "event", name: "Event", icon: <CalendarIcon />, placeholder: "Team lunch, Thursday" },
      ]}
      onAdd={() => {}}
    />
  )
}

export function AddFails() {
  return (
    <QuickAdd kinds={[{ id: "note", name: "Note", icon: <FileTextIcon />, placeholder: "Write a note" }]} onAdd={async () => ({ error: "You are offline. Your note is still here." })} />
  )
}

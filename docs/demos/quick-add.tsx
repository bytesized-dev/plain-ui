"use client"

import { CalendarIcon } from "@/components/icons/calendar"
import { CheckIcon } from "@/components/icons/check"
import { FileTextIcon } from "@/components/icons/file-text"
import { QuickAdd } from "@/components/ui/quick-add"

export default function QuickAddDemo() {
  return (
    <QuickAdd
      kinds={[
        { id: "task", name: "Task", icon: <CheckIcon />, placeholder: "Order more clay" },
        { id: "note", name: "Note", icon: <FileTextIcon />, placeholder: "Glaze ran at 1240 degrees" },
        { id: "event", name: "Event", icon: <CalendarIcon />, placeholder: "Kiln opening, Friday at 10" },
      ]}
      onAdd={() => new Promise<void>((done) => setTimeout(done, 700))}
    />
  )
}

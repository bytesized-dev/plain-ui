"use client"

import * as React from "react"

import { isAddress } from "@/lib/form-model"
import type { SaveAnswer } from "@/lib/block-utils"
import { emptyContact, type FormContact, type FormContactField, type FormContactGroup } from "@/lib/form-contacts"
import { ParleyChips } from "@/components/parley/ui/chips"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"

/* A file can bring anything. What a date or a number field can't show stays text, so it is not lost with the next save. */
const typeOf = ({ kind }: FormContactField, value = "") => (kind === "date" && /^(\d{4}-\d\d-\d\d)?$/.test(value) ? { type: "date" } : kind === "number" && !Number.isNaN(Number(value)) ? { type: "number", step: "any" } : { type: "text" })

type ParleyPerson = Omit<FormContact, "id" | "addedAt">

/** Everything you know about one person, to write down or to change. */
function ParleyPersonDialog({ open, onOpenChange, person, groups = [], fields = [], onSave }: { open: boolean; onOpenChange: (open: boolean) => void; /** Leave it out for someone new. */ person?: ParleyPerson; groups?: FormContactGroup[]; fields?: FormContactField[]; onSave: (person: ParleyPerson) => SaveAnswer }) {
  const start = person ?? emptyContact()
  const [picked, setPicked] = React.useState(start.groups)
  /* It opens with what is saved, also after it was closed halfway. */
  const [was, setWas] = React.useState(open)
  if (was !== open) {
    setWas(open)
    if (open) setPicked(start.groups)
  }

  return (
    <ParleyFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={person ? "Change this person" : "Add a person"}
      submit={person ? "Save" : "Add"}
      onSubmit={(form) => {
        const text = (name: string) => String(form.get(name) ?? "").trim()
        const email = text("email").toLowerCase()
        if (!isAddress(email)) return { error: "Write an email address, such as ada@example.com." }
        const own = Object.fromEntries(fields.flatMap((field) => (text(`own-${field.id}`) ? [[field.id, text(`own-${field.id}`)]] : [])))
        return onSave({ ...start, email, name: text("name"), phone: text("phone"), company: text("company"), note: text("note"), groups: picked, fields: own })
      }}
    >
      <ParleyField name="email" label="Email" type="email" autoCapitalize="none" spellCheck={false} defaultValue={start.email} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ParleyField name="name" label="Name" maxLength={120} defaultValue={start.name} />
        <ParleyField name="phone" label="Phone" type="tel" maxLength={40} defaultValue={start.phone} />
        <ParleyField name="company" label="Company" maxLength={120} defaultValue={start.company} />
        {fields.map((field) => (
          <ParleyField key={field.id} name={`own-${field.id}`} label={field.name} maxLength={200} {...typeOf(field, start.fields[field.id])} defaultValue={start.fields[field.id] ?? ""} />
        ))}
      </div>
      {groups.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-[13.5px] font-medium">Groups</p>
          <ParleyChips label="Groups" chips={groups.map((group) => ({ id: group.id, label: group.name }))} value={picked} onValueChange={setPicked} />
        </div>
      )}
      <ParleyTextArea name="note" label="Note" hint="Only people in your workspace see it." maxLength={2000} defaultValue={start.note} />
    </ParleyFormDialog>
  )
}

export { ParleyPersonDialog, type ParleyPerson }

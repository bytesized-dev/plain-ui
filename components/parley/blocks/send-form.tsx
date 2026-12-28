"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import type { FormContact } from "@/lib/form-contacts"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyTextArea } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"

/** How many people get it in one go. */
const MOST = 200

/** Sends a form that is open to people you picked. Who asked for no more emails is left out, and it says so. */
function ParleySendForm({ open, onOpenChange, people, forms, onSend }: { open: boolean; onOpenChange: (open: boolean) => void; people: FormContact[]; /** The forms that are open. */ forms: { id: string; name: string }[]; onSend: (formId: string, emails: string[], note: string) => SaveAnswer }) {
  const [form, setForm] = React.useState(forms[0]?.id)
  const picked = forms.find((one) => one.id === form) ?? forms[0]
  const to = people.filter((one) => !one.quiet)
  const quiet = people.length - to.length
  return (
    <ParleyFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Send a form"
      description={to.length === 1 ? `To ${to[0].name || to[0].email}.` : `To ${to.length} people. Each gets a link of their own.`}
      submit="Send"
      onSubmit={(sent) => {
        if (!picked) return { error: "No form is open. Publish one first." }
        if (!to.length) return { error: people.length === 1 ? "This person asked for no more emails." : "These people asked for no more emails." }
        if (to.length > MOST) return { error: `Send to at most ${MOST} people at a time. You picked ${to.length}.` }
        return onSend(picked.id, to.map((one) => one.email), String(sent.get("note")).trim())
      }}
    >
      {picked ? <ParleySelect show label="Form" options={forms.map((one) => ({ value: one.id, label: one.name }))} value={picked.id} onValueChange={setForm} /> : <p className="text-ink-2">No form is open. Publish one first.</p>}
      <ParleyTextArea name="note" label="A few words from you" hint="You can leave it empty." maxLength={600} />
      {quiet > 0 && to.length > 0 && <p className="text-[13.5px] text-ink-2">{quiet === 1 ? "1 person" : `${quiet} people`} asked for no more emails and {quiet === 1 ? "is" : "are"} left out.</p>}
    </ParleyFormDialog>
  )
}

export { ParleySendForm }

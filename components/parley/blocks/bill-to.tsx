"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { ParleySettingGroup, ParleySettingRow } from "@/components/parley/blocks/settings"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"

/** Who the invoices are for. Everything but the email may be empty. */
type ParleyBillTo = { name: string; address: string; taxId: string; /** Where the invoices go. */ email: string }

/** The company, the address and the tax number on the invoices. */
function ParleyBillToForm({ to, onSave }: { to: ParleyBillTo; onSave: (to: ParleyBillTo) => SaveAnswer }) {
  const [open, setOpen] = React.useState(false)
  const lines = [to.name, ...to.address.split("\n"), to.taxId].filter(Boolean)
  return (
    <>
      <ParleySettingGroup title="On your invoices" action={<ParleyButton kind="outline" size="sm" aria-label="Change what is on your invoices" onClick={() => setOpen(true)}>Change</ParleyButton>}>
        <ParleySettingRow title="For" hint={lines.length ? undefined : "Your name. Add a company, an address or a tax number."}>
          {lines.length > 0 && <address className="min-w-0 text-end whitespace-pre-line text-ink-2 not-italic wrap-anywhere">{lines.join("\n")}</address>}
        </ParleySettingRow>
        <ParleySettingRow title="Sent to">
          <span className="min-w-0 truncate text-ink-2">{to.email}</span>
        </ParleySettingRow>
      </ParleySettingGroup>
      <ParleyFormDialog
        open={open}
        onOpenChange={setOpen}
        title="On your invoices"
        description="It is on every invoice from now on. The ones you have stay as they are."
        submit="Save"
        onSubmit={(form) => {
          const text = (name: string) => String(form.get(name) ?? "").trim()
          const next = { name: text("company"), address: text("address"), taxId: text("tax"), email: text("email") }
          return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(next.email) ? onSave(next) : { error: "Write an email address, such as name@example.com." }
        }}
      >
        <div className="grid gap-4">
          <ParleyField label="Company or name" name="company" defaultValue={to.name} maxLength={120} autoComplete="organization" />
          <ParleyTextArea label="Address" name="address" defaultValue={to.address} rows={3} maxLength={400} autoComplete="street-address" />
          <ParleyField label="Tax number" name="tax" defaultValue={to.taxId} maxLength={40} hint="Such as a VAT number." />
          <ParleyField label="Send invoices to" name="email" type="email" defaultValue={to.email} maxLength={200} autoComplete="email" />
        </div>
      </ParleyFormDialog>
    </>
  )
}

export { ParleyBillToForm, type ParleyBillTo }

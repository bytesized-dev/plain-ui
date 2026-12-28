"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { CONTACT_FIELDS, type FormContactField } from "@/lib/form-contacts"
import { PencilIcon } from "@/components/icons/pencil"
import { PlusIcon } from "@/components/icons/plus"
import { TrashIcon } from "@/components/icons/trash"
import { ParleySettingGroup, ParleySettingRow } from "@/components/parley/blocks/settings"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"

const KINDS: Record<FormContactField["kind"], string> = { text: "Text", number: "Number", date: "Date" }

/** The things you keep about people: the four everyone has, and your own. */
function ParleyContactFields({ fields, used = {}, onSave, onDelete }: { fields: FormContactField[]; /** How many people have something in each, by id. */ used?: Record<string, number>; /** Without an id it is a new one. */ onSave: (field: Omit<FormContactField, "id"> & { id?: string }) => SaveAnswer; onDelete: (id: string) => SaveAnswer }) {
  const [open, setOpen] = React.useState<"edit" | "delete">()
  const [field, setField] = React.useState<FormContactField>()
  const [kind, setKind] = React.useState<FormContactField["kind"]>("text")
  function edit(one?: FormContactField) {
    setField(one)
    setKind(one?.kind ?? "text")
    setOpen("edit")
  }
  const has = (field && used[field.id]) ?? 0
  return (
    <>
      <ParleySettingGroup title="Everyone has these">
        {CONTACT_FIELDS.map((one) => (
          <ParleySettingRow key={one.id} title={one.name} hint={one.id === "email" ? "One person for each address" : undefined}>
            <span className="text-ink-2">Text</span>
          </ParleySettingRow>
        ))}
      </ParleySettingGroup>
      <ParleySettingGroup
        title="Your own"
        action={
          <ParleyButton onClick={() => edit()}>
            <PlusIcon />
            New field
          </ParleyButton>
        }
      >
        {fields.map((one) => (
          <ParleySettingRow key={one.id} title={one.name} hint={used[one.id] ? `Filled in for ${used[one.id].toLocaleString("en-US")}` : "Empty for everyone"}>
            <div className="flex items-center gap-1">
              <span className="me-2 text-ink-2">{KINDS[one.kind]}</span>
              <ParleyIconButton label={`Rename ${one.name}`} onClick={() => edit(one)}>
                <PencilIcon />
              </ParleyIconButton>
              <ParleyIconButton label={`Delete ${one.name}`} onClick={() => (setField(one), setOpen("delete"))}>
                <TrashIcon />
              </ParleyIconButton>
            </div>
          </ParleySettingRow>
        ))}
        {fields.length === 0 && <ParleySettingRow title="None yet" hint="Such as a birthday, a size or a customer number." />}
      </ParleySettingGroup>
      <ParleyFormDialog
        open={open === "edit"}
        onOpenChange={(next) => !next && setOpen(undefined)}
        title={field ? "Rename the field" : "New field"}
        submit={field ? "Save" : "Add"}
        onSubmit={(form) => {
          const name = String(form.get("name")).trim()
          if (!name) return { error: "Give it a name." }
          if ([...CONTACT_FIELDS, ...fields].some((one) => one.id !== field?.id && one.name.toLowerCase() === name.toLowerCase())) return { error: "There is a field with this name already." }
          return onSave({ id: field?.id, name, kind })
        }}
      >
        <ParleyField name="name" label="Name" placeholder="Birthday" maxLength={40} defaultValue={field?.name} />
        {!field && <ParleySelect show label="What goes in it" options={Object.entries(KINDS).map(([value, label]) => ({ value, label }))} value={kind} onValueChange={(next) => setKind(next as FormContactField["kind"])} />}
      </ParleyFormDialog>
      <ParleyConfirm
        open={open === "delete"}
        onOpenChange={(next) => !next && setOpen(undefined)}
        title={`Delete ${field?.name}?`}
        description={has ? `What is written in it goes too, for ${has === 1 ? "1 person" : `${has.toLocaleString("en-US")} people`}.` : "Nobody has anything in it."}
        action="Delete"
        onConfirm={() => field && onDelete(field.id)}
      />
    </>
  )
}

export { ParleyContactFields }

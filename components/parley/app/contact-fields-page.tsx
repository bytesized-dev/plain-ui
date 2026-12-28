"use client"

import { newId } from "@/lib/block-utils"
import { useContacts } from "@/components/parley/app/contacts"
import { useParley } from "@/components/parley/app/store"
import { ParleyContactFields } from "@/components/parley/blocks/contact-fields"
import { ParleyPage } from "@/components/parley/blocks/page"

function ContactFieldsPage() {
  const { store } = useParley()
  const { contacts: all, wait } = useContacts()
  if (!all) return wait
  const used = Object.fromEntries(all.fields.map((field) => [field.id, all.contacts.filter((one) => one.fields[field.id]).length]))
  return (
    <ParleyPage title="Fields" description="What you keep about people. A new one shows on every person.">
      <ParleyContactFields fields={all.fields} used={used} onSave={({ id, ...field }) => store.saveContactField({ id: id ?? newId("field"), ...field })} onDelete={store.deleteContactField} />
    </ParleyPage>
  )
}

export { ContactFieldsPage }

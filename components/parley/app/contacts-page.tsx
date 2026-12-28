"use client"

import { useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { newId } from "@/lib/block-utils"
import { contactsFile } from "@/lib/form-contacts"
import { saveFile } from "@/lib/product-tools"
import { useContacts, useSending } from "@/components/parley/app/contacts"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyContactsScreen } from "@/components/parley/screens/contacts-screen"
import { toast } from "@/components/ui/toast"

function ContactsPage() {
  const { store } = useParley()
  const router = useRouter()
  const group = useSearchParams().get("group") ?? undefined
  const sending = useSending()
  const { contacts: all, wait } = useContacts()
  if (!all) return wait
  return (
    <ParleyContactsScreen
      {...all}
      {...sending}
      group={group}
      hrefOf={paths.person}
      groupHref={(id) => (id ? paths.contactGroup(id) : paths.contacts)}
      importHref={paths.contactImport + (group ? `?group=${encodeURIComponent(group)}` : "")}
      fieldsHref={paths.contactFields}
      onNavigate={(href) => router.push(href)}
      onAdd={async (person) => {
        const answer = await store.saveContact({ ...person, id: newId("contact"), addedAt: new Date().toISOString() })
        if (problemIn(answer)) return answer
        toast.success(`${person.name || person.email} is in your contacts`)
      }}
      onGroup={async (ids, id, on) => {
        const answer = await store.groupContacts(ids, id, on)
        if (problemIn(answer)) return answer
        const name = all.groups.find((one) => one.id === id)?.name
        toast.success(`${ids.length === 1 ? "1 person is" : `${ids.length} people are`} ${on ? "in" : "out of"} ${name}`)
      }}
      onDelete={(ids) => store.deleteContacts(ids)}
      onSaveGroup={async ({ id, name }) => {
        const saved = { id: id ?? newId("group"), name }
        const answer = await store.saveContactGroup(saved)
        if (problemIn(answer)) return answer
        if (!id) router.push(paths.contactGroup(saved.id))
      }}
      onDeleteGroup={async (id) => {
        const answer = await store.deleteContactGroup(id)
        if (problemIn(answer)) return answer
        router.replace(paths.contacts)
      }}
      onDownload={(people) => {
        /* The mark in front tells a spreadsheet that the letters are UTF-8. */
        saveFile("Contacts.csv", `\ufeff${contactsFile(people, all.groups, all.fields)}`, "text/csv;charset=utf-8")
      }}
    />
  )
}

export { ContactsPage }

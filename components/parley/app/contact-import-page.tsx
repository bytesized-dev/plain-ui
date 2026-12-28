"use client"

import { useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { newId } from "@/lib/block-utils"
import { useContacts } from "@/components/parley/app/contacts"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyPeopleImport } from "@/components/parley/blocks/people-import"

function ContactImportPage() {
  const { store } = useParley()
  const router = useRouter()
  const group = useSearchParams().get("group") ?? undefined
  const { contacts: all, wait } = useContacts()
  if (!all) return wait
  return (
    <ParleyPage title="Bring in people">
      <ParleyPeopleImport
        fields={all.fields}
        groups={all.groups}
        group={all.groups.some((one) => one.id === group) ? group : undefined}
        onAddField={async (name) => {
          const id = newId("field")
          const problem = problemIn(await store.saveContactField({ id, name, kind: "text" }))
          return problem ? { error: problem } : { id }
        }}
        onImport={store.importContacts}
        onDone={(id) => router.push(id ? paths.contactGroup(id) : paths.contacts)}
      />
    </ParleyPage>
  )
}

export { ContactImportPage }

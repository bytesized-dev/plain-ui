"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { useContacts, useSending } from "@/components/parley/app/contacts"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyPersonScreen } from "@/components/parley/screens/person-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

function PersonPage() {
  const id = decodeURIComponent(String(useParams().id))
  const { data, people, automations, store } = useParley()
  const router = useRouter()
  const sending = useSending()
  const { contacts: all, wait } = useContacts()
  const isIn = !!data
  React.useEffect(() => (isIn ? store.show("people", id) : undefined), [store, id, isIn])
  React.useEffect(() => (isIn ? store.show("automations") : undefined), [store, isIn])
  if (!all || !data) return wait
  const person = all.contacts.find((one) => one.id === id)
  if (!person)
    return (
      <ParleyPage title="Nobody is here">
        <ParleyEmpty title="This person is not in your contacts" action={<ParleyButton kind="outline" onClick={() => router.push(paths.contacts)}>See everyone</ParleyButton>}>
          Someone deleted them, or the link is not complete.
        </ParleyEmpty>
      </ParleyPage>
    )
  return (
    <ParleyPersonScreen
      key={id}
      {...all}
      {...sending}
      person={person}
      events={people[id]}
      nameOf={({ automationId, formId }) => (automationId ? (Array.isArray(automations) && automations.find((one) => one.id === automationId)?.name) || "An automation" : (data.forms.find((one) => one.id === formId)?.name ?? "A form"))}
      hrefOf={(event) => (event.automationId ? paths.automation(event.automationId) : event.answerId ? paths.answer(event.formId, event.answerId) : event.kind === "mail" ? paths.messages(event.formId, "sent") : paths.share(event.formId, "emails"))}
      backHref={paths.contacts}
      onNavigate={(href) => router.push(href)}
      onSave={async (next) => {
        const answer = await store.saveContact({ ...person, ...next })
        if (problemIn(answer)) return answer
        if (next.email !== person.email) void store.loadPerson(id)
      }}
      onDelete={async () => {
        const answer = await store.deleteContacts([id])
        if (problemIn(answer)) return answer
        router.replace(paths.contacts)
      }}
      onSend={async (...sent) => {
        const answer = await sending.onSend(...sent)
        if (problemIn(answer)) return answer
        void store.loadPerson(id)
      }}
      onRetry={() => void store.loadPerson(id)}
    />
  )
}

export { PersonPage }

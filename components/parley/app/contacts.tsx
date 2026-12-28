"use client"

import * as React from "react"

import { localDay } from "@/lib/block-utils"
import { stateOf } from "@/lib/form-model"
import type { ParleyContacts } from "@/components/parley/app/api"
import { useParley } from "@/components/parley/app/store"
import { sentTo } from "@/components/parley/blocks/invites"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

/** The people, fresh each time a page of theirs opens. Until they are here, `wait` says so. */
function useContacts(): { contacts: ParleyContacts; wait?: undefined } | { contacts?: undefined; wait: React.ReactNode } {
  const { contacts, data, store } = useParley()
  /* Signed out, the page stands still behind the way in. */
  const isIn = !!data
  React.useEffect(() => (isIn ? store.show("contacts") : undefined), [store, isIn])
  if (contacts === "failed")
    return {
      wait: (
        <ParleyPage title="Contacts">
          <ParleyEmpty title="The contacts did not load" action={<ParleyButton kind="outline" onClick={() => void store.loadContacts()}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
        </ParleyPage>
      ),
    }
  if (!contacts)
    return {
      wait: (
        <main className="grid min-h-0 flex-1 place-items-center">
          <Spinner className="size-5" label="Loading" />
        </main>
      ),
    }
  return { contacts }
}

/** What both pages of people do the same way. */
function useSending() {
  const { data, store } = useParley()
  const today = localDay()
  const forms = (data?.forms ?? []).filter((form) => stateOf(form, today) === "live").map(({ id, name }) => ({ id, name }))
  async function send(formId: string, emails: string[], note: string) {
    const answer = await store.sendInvites(formId, emails, note)
    if ("error" in answer) return answer
    toast.success(sentTo(emails, answer.sent))
  }
  return { forms, onSend: send }
}

export { useContacts, useSending }

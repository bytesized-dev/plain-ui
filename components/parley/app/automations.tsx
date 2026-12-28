"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { newId } from "@/lib/block-utils"
import type { FormAutomation } from "@/lib/form-automation"
import type { ParleyContacts, ParleyData } from "@/components/parley/app/api"
import { automationFrom, IDEAS } from "@/components/parley/app/automation-ideas"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { Spinner } from "@/components/ui/spinner"

type Loaded = { data: ParleyData; automations: FormAutomation[]; contacts: ParleyContacts }

/** The automations, and the people and groups they are about. Until all of it is here, `wait` says so. */
function useAutomations(): { all: Loaded; wait?: undefined } | { all?: undefined; wait: React.ReactNode } {
  const { data, automations, contacts, store } = useParley()
  /* Signed out, the page stands still behind the way in. */
  const isIn = !!data
  const load = React.useCallback(() => {
    void store.loadAutomations()
    void store.loadContacts()
  }, [store])
  React.useEffect(() => (isIn ? store.show("automations") : undefined), [store, isIn])
  React.useEffect(() => (isIn ? store.show("contacts") : undefined), [store, isIn])
  if (automations === "failed" || contacts === "failed")
    return {
      wait: (
        <ParleyPage title="Automations">
          <ParleyEmpty title="The automations did not load" action={<ParleyButton kind="outline" onClick={load}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
        </ParleyPage>
      ),
    }
  if (!data || !automations || !contacts)
    return {
      wait: (
        <main className="grid min-h-0 flex-1 place-items-center">
          <Spinner className="size-5" label="Loading" />
        </main>
      ),
    }
  return { all: { data, automations, contacts } }
}

/** Makes one from an idea, or an empty one, and opens it. */
function useNewAutomation() {
  const { data, store } = useParley()
  const router = useRouter()
  return async (idea?: string) => {
    const made = automationFrom(newId("auto"), IDEAS.find((one) => one.id === idea), data?.account.email ?? "")
    const answer = await store.addAutomation(made)
    if (problemIn(answer)) return answer
    router.push(paths.automation(made.id))
  }
}

export { useAutomations, useNewAutomation }

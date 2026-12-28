"use client"

import * as React from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import { problemIn } from "@/lib/block-hooks"
import { START_THEME } from "@/lib/form-model"
import { useAutomations } from "@/components/parley/app/automations"
import { paths, siteOf } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyAutomationScreen, type ParleyAutomationView } from "@/components/parley/screens/automation-screen"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { toast } from "@/components/ui/toast"

function AutomationPage() {
  const id = decodeURIComponent(String(useParams().id))
  const asked = useSearchParams().get("view")
  const view: ParleyAutomationView = asked === "people" || asked === "numbers" ? asked : "steps"
  const { data, runs, saving, store } = useParley()
  const router = useRouter()
  const { all, wait } = useAutomations()
  const isIn = !!data
  React.useEffect(() => (isIn ? store.show("runs", id) : undefined), [store, id, isIn])
  if (!all) return wait
  const automation = all.automations.find((one) => one.id === id)
  if (!automation)
    return (
      <ParleyPage title="Nothing is here">
        <ParleyEmpty title="This automation is gone" action={<ParleyButton kind="outline" onClick={() => router.push(paths.automations)}>See all automations</ParleyButton>}>
          Someone deleted it, or the link is not complete.
        </ParleyEmpty>
      </ParleyPage>
    )
  const { forms, account, preferences } = all.data
  const { contacts: people, groups } = all.contacts
  const first = forms.find((one) => one.id === automation.start.formId) ?? forms[0]
  return (
    <ParleyAutomationScreen
      key={id}
      automation={automation}
      runs={runs[id]}
      view={view}
      saving={saving[id]}
      forms={forms}
      groups={groups}
      people={people}
      mail={{
        by: preferences.organization,
        theme: first?.draft.theme ?? START_THEME,
        linkOf: (form) => {
          const slug = forms.find((one) => one.id === form)?.slug
          return slug && siteOf(window.location) + paths.open(slug)
        },
      }}
      owner={account.email}
      backHref={paths.automations}
      personHref={(contact) => (people.some((one) => one.id === contact) ? paths.person(contact) : undefined)}
      onView={(next) => router.replace(paths.automation(id, next), { scroll: false })}
      onNavigate={(href) => router.push(href)}
      onChange={(change) => store.changeAutomation(id, change)}
      onTurn={(on) => store.turnAutomation(id, on)}
      onDelete={async () => {
        const answer = await store.deleteAutomation(id)
        if (problemIn(answer)) return answer
        router.replace(paths.automations)
      }}
      onTry={(contact) => store.tryAutomation(id, contact)}
      onStart={async (ids) => {
        const answer = await store.startRuns(id, ids)
        if ("error" in answer) return answer
        toast.success(answer.started === 1 ? "It started for 1 person" : `It started for ${answer.started} people`)
        router.replace(paths.automation(id, "people"), { scroll: false })
      }}
      onStop={(run) => store.stopRun(id, run)}
      onRetry={() => void store.loadRuns(id)}
    />
  )
}

export { AutomationPage }

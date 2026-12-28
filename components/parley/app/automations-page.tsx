"use client"

import { useRouter } from "next/navigation"

import { IDEAS } from "@/components/parley/app/automation-ideas"
import { useAutomations, useNewAutomation } from "@/components/parley/app/automations"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyAutomationsScreen } from "@/components/parley/screens/automations-screen"

function AutomationsPage() {
  const { store } = useParley()
  const router = useRouter()
  const start = useNewAutomation()
  const { all, wait } = useAutomations()
  if (!all) return wait
  return (
    <ParleyAutomationsScreen
      automations={all.automations}
      forms={all.data.forms}
      groups={all.contacts.groups}
      ideas={IDEAS}
      hrefOf={(id) => paths.automation(id)}
      newHref={paths.automationIdeas}
      onNavigate={(href) => router.push(href)}
      onPick={start}
      onTurn={store.turnAutomation}
    />
  )
}

export { AutomationsPage }

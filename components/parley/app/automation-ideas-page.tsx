"use client"

import { IDEAS } from "@/components/parley/app/automation-ideas"
import { useNewAutomation } from "@/components/parley/app/automations"
import { ParleyAutomationIdeas } from "@/components/parley/blocks/automation-ideas"
import { ParleyPage } from "@/components/parley/blocks/page"

function AutomationIdeasPage() {
  const start = useNewAutomation()
  return (
    <ParleyPage title="New automation" description="Start with one of these and change every word of it. It runs when you turn it on." wide>
      <ParleyAutomationIdeas ideas={IDEAS} onPick={start} />
    </ParleyPage>
  )
}

export { AutomationIdeasPage }

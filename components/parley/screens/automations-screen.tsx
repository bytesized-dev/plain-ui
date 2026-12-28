"use client"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormAutomation, FormAutomationForm } from "@/lib/form-automation"
import type { FormContactGroup } from "@/lib/form-contacts"
import { PlusIcon } from "@/components/icons/plus"
import { ParleyAutomationIdeas, type ParleyAutomationIdea } from "@/components/parley/blocks/automation-ideas"
import { ParleyAutomationList } from "@/components/parley/blocks/automation-list"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton } from "@/components/parley/ui/button"

/** What happens by itself after someone answers. While there is nothing, it shows what you could start with. */
function ParleyAutomationsScreen({ automations, forms, groups, ideas, hrefOf, newHref, onNavigate, onPick, onTurn }: { automations: FormAutomation[]; forms: FormAutomationForm[]; groups: FormContactGroup[]; ideas: ParleyAutomationIdea[]; hrefOf: (id: string) => string; newHref: string; onNavigate: (href: string) => void; /** Gets nothing for an empty one. */ onPick: (idea?: string) => SaveAnswer; onTurn: (id: string, on: boolean) => SaveAnswer }) {
  return (
    <ParleyPage
      title="Automations"
      description="Write to people at the right moment, without doing it by hand."
      wide={!automations.length}
      action={
        automations.length > 0 && (
          <ParleyButton asChild>
            <a href={newHref} onClick={(event) => followLink(event, newHref, onNavigate)}>
              <PlusIcon />
              New automation
            </a>
          </ParleyButton>
        )
      }
    >
      {automations.length ? <ParleyAutomationList {...{ automations, forms, groups, hrefOf, onNavigate, onTurn }} /> : <ParleyAutomationIdeas ideas={ideas} onPick={onPick} />}
    </ParleyPage>
  )
}

export { ParleyAutomationsScreen }

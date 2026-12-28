"use client"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { automationIssues, sayStart, type FormAutomation, type FormAutomationForm } from "@/lib/form-automation"
import type { FormContactGroup } from "@/lib/form-contacts"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

const count = (n: number, one: string, more: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : more}`

/** Automations one under the other, each with what starts it, how many people went through, and a switch. */
function ParleyAutomationList({ automations, forms, groups, hrefOf, onNavigate, onTurn }: { automations: FormAutomation[]; forms: FormAutomationForm[]; groups: FormContactGroup[]; hrefOf: (id: string) => string; onNavigate?: (href: string) => void; onTurn: (id: string, on: boolean) => SaveAnswer }) {
  return (
    <ul aria-label="Automations" className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {automations.map((one) => {
        const issue = automationIssues(one, forms, groups)[0]
        const href = hrefOf(one.id)
        return (
          <li key={one.id} className="relative flex items-center gap-4 rounded-(--card-radius) border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <a href={href} onClick={(event) => followLink(event, href, onNavigate)} className="rounded-[4px] text-[15px] font-medium wrap-anywhere after:absolute after:inset-0 after:rounded-(--card-radius) focus-ring">
                  {one.name}
                </a>
                {issue ? <ParleyTag tone={one.on ? "danger" : "warn"}>{one.on ? "Stands still" : "Not finished"}</ParleyTag> : <ParleyTag tone={one.on ? "ok" : "neutral"}>{one.on ? "On" : "Off"}</ParleyTag>}
              </div>
              <p className="mt-0.5 text-ink-2 wrap-anywhere">{sayStart(one.start, forms, groups)}</p>
              <p className="mt-1.5 text-[13px] text-ink-2 tabular-nums">{one.started ? `${count(one.started, "person", "people")} so far, ${one.going} on the way` : "Nobody yet"}</p>
            </div>
            <Switch
              aria-label={`Run ${one.name}`}
              checked={one.on}
              className="relative"
              onCheckedChange={async (on) => {
                /* Turning it on with something missing would only look as if it ran. */
                if (on && issue) return toast.error(`${issue.text} Then turn it on.`)
                const done = await attempt(() => onTurn(one.id, on), "It was not saved. Try again.")
                if (!done.ok) toast.error(done.message)
              }}
            />
          </li>
        )
      })}
    </ul>
  )
}

export { ParleyAutomationList }

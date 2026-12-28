"use client"

import { followLink } from "@/lib/block-utils"
import { limitState } from "@/lib/form-team"
import { cn } from "@/lib/utils"

/** Over every page, once the plan is nearly full or full. */
function ParleyLimitBar({ used, limit, usageHref, plansHref, onNavigate }: { used: number; limit: number; usageHref: string; plansHref: string; onNavigate?: (href: string) => void }) {
  const state = limitState(used, limit)
  if (state === "fine") return null
  const link = (href: string, text: string) => <a href={href} onClick={(event) => followLink(event, href, onNavigate)} className="rounded-[4px] font-medium underline underline-offset-4 focus-ring">{text}</a>
  return (
    <div role="status" className={cn("flex shrink-0 flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center text-[13.5px]", state === "over" ? "bg-danger/12 text-danger-ink" : "bg-warn/14 text-warn-ink")}>
      <span>{state === "over" ? "You reached the limit of this month. New ones are kept for you." : `${(limit - used).toLocaleString("en-US")} answers left this month.`}</span>
      <span className="flex gap-4">{link(plansHref, "Get a bigger plan")}{link(usageHref, "See where they go")}</span>
    </div>
  )
}

export { ParleyLimitBar }

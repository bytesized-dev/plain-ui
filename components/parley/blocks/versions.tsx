"use client"

import type { FormVersion } from "@/lib/form-review"
import { cn } from "@/lib/utils"
import { ParleyTag } from "@/components/parley/ui/tag"

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
/** The id of what is not published yet. */
const DRAFT = "draft"

/** Each time a form went out, the newest first, to pick one. On top is what nobody sees yet, when there is something. */
function ParleyVersions({ versions, changed, live = true, selected, onSelect, className }: { versions: FormVersion[]; /** The draft is not what people see. */ changed: boolean; /** The newest version is what people see now. */ live?: boolean; selected?: string; onSelect: (id: string) => void; className?: string }) {
  const rows = [...(changed ? [{ id: DRAFT, title: "Not published yet", hint: "What you are working on", tag: undefined }] : []), ...versions.map((one, n) => ({ id: one.id, title: one.note || day.format(new Date(one.at)), hint: `${one.note ? `${day.format(new Date(one.at))}, by` : "By"} ${one.by}`, tag: n === 0 && live ? "Live" : undefined }))]
  return (
    <ol aria-label="Versions" className={cn("grid grid-cols-[minmax(0,1fr)] gap-0.5", className)}>
      {rows.map((one) => (
        <li key={one.id}>
          <button type="button" aria-current={one.id === selected || undefined} onClick={() => onSelect(one.id)} className="flex w-full cursor-pointer items-center gap-2 rounded-[11px] px-3 py-2.5 text-start hover:bg-hover focus-ring-inset aria-[current=true]:bg-(--tint)">
            <span className="min-w-0 flex-1 leading-snug">
              <span className="block truncate font-medium">{one.title}</span>
              <span className="block truncate text-[13px] text-ink-2">{one.hint}</span>
            </span>
            {one.tag && <ParleyTag tone="ok">{one.tag}</ParleyTag>}
          </button>
        </li>
      ))}
    </ol>
  )
}

export { DRAFT, ParleyVersions }

"use client"

import * as React from "react"

import type { FormKind } from "@/lib/form-model"
import { ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleySearch } from "@/components/parley/ui/field"
import { PARLEY_KINDS, ParleyKind } from "@/components/parley/ui/kind"

/** Every kind of question, to add one or to change one. Type to narrow the list, and Enter takes the first. */
function ParleyKindPicker({ open, onOpenChange, title = "Add a question", without = [], onPick }: { open: boolean; onOpenChange: (open: boolean) => void; title?: string; /** Kinds to leave out. */ without?: FormKind[]; onPick: (kind: FormKind) => void }) {
  const [query, setQuery] = React.useState("")
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const groups = PARLEY_KINDS.map((group) => ({ ...group, kinds: group.kinds.filter((one) => !without.includes(one.kind) && words.every((word) => `${one.label} ${one.hint} ${one.words}`.toLowerCase().includes(word))) })).filter((group) => group.kinds.length > 0)

  function pick(kind: FormKind) {
    onOpenChange(false)
    setQuery("")
    onPick(kind)
  }

  return (
    <ParleyDialog open={open} onOpenChange={onOpenChange} title={title} className="sm:max-w-[760px]">
      <div className="grid gap-5 pb-1">
        <ParleySearch
          label="What do you want to ask?"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing || !groups.length) return
            event.preventDefault()
            pick(groups[0].kinds[0].kind)
          }}
        />
        <p role="status" className="sr-only">{words.length ? `${groups.reduce((sum, group) => sum + group.kinds.length, 0)} kinds` : ""}</p>
        {groups.map((group) => (
          <section key={group.title} aria-label={group.title} className="grid gap-1.5">
            <h3 className="px-2 text-[13px] font-medium text-ink-2">{group.title}</h3>
            <ul className="grid gap-0.5 sm:grid-cols-2 md:grid-cols-3">
              {group.kinds.map((one) => (
                <li key={one.kind}>
                  <button type="button" onClick={() => pick(one.kind)} className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-[11px] px-2 py-1.5 text-start hover:bg-hover focus-ring-inset">
                    <ParleyKind kind={one.kind} className="size-9 rounded-[10px]" />
                    <span className="min-w-0 leading-snug">
                      <span className="block font-medium">{one.label}</span>
                      <span className="block text-[13px] text-ink-2">{one.hint}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="px-2 py-6 text-center text-ink-2">Nothing is called that. Try “pick” or “write”.</p>}
      </div>
    </ParleyDialog>
  )
}

export { ParleyKindPicker }

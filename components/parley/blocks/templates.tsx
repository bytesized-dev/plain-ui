"use client"

import * as React from "react"

import type { FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ClockIcon } from "@/components/icons/clock"
import { ParleySearch } from "@/components/parley/ui/field"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyThemeCard } from "@/components/parley/ui/theme"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ParleyTemplateItem = { id: string; name: string; about: string; group: string; /** For the search. */ words?: string; minutes: number; questions: number; theme: FormTheme; /** The first words of the form, on its card. */ title?: string }

/** Forms to start from, by what they are for, with a search. Pressing one hands over its id. */
function ParleyTemplates({ templates, groups, onPick, className }: { templates: ParleyTemplateItem[]; groups: string[]; onPick: (id: string) => void; className?: string }) {
  const [group, setGroup] = React.useState("")
  const [query, setQuery] = React.useState("")
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = templates.filter((one) => (!group || one.group === group) && words.every((word) => `${one.name} ${one.about} ${one.group} ${one.words ?? ""}`.toLowerCase().includes(word)))
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-5", className)}>
      <div className="flex flex-wrap items-center gap-3">
        <ParleySearch label="Search the templates" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full sm:w-64" />
        <div className="-mx-4 max-w-[100vw] overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <ToggleGroup type="single" aria-label="What it is for" value={group || "all"} onValueChange={(next) => next && setGroup(next === "all" ? "" : next)} className="rounded-[11px]">
            {["all", ...groups].map((one) => (
              <ToggleGroupItem key={one} value={one} className="rounded-[8px] whitespace-nowrap">
                {one === "all" ? "All" : one}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <p role="status" className="sr-only">{`${shown.length} templates`}</p>
      {shown.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((one) => (
            <li key={one.id}>
              <button type="button" onClick={() => onPick(one.id)} className="group/card flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-(--card-radius) border border-line bg-surface text-start transition-colors hover:border-line-strong focus-ring">
                <ParleyThemeCard theme={one.theme} title={one.title} className="w-full border-b border-line" />
                <span className="grid flex-1 content-start gap-1 p-4">
                  <span className="text-[15px] font-medium">{one.name}</span>
                  <span className="text-ink-2">{one.about}</span>
                  <span className="mt-2 flex items-center gap-1.5 text-[13px] text-ink-2">
                    <ClockIcon aria-hidden play="none" className="size-3.5" />
                    {one.questions} questions, {one.minutes} {one.minutes === 1 ? "minute" : "minutes"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ParleyEmpty title="No template fits">Try fewer words, or start with an empty form.</ParleyEmpty>
      )}
    </div>
  )
}

export { ParleyTemplates, type ParleyTemplateItem }

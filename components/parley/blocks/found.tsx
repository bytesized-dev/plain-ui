"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import type { FormFound } from "@/lib/form-home"
import { ParleyButton } from "@/components/parley/ui/button"

const PAGE = 8

/** Shows the words that were looked for inside a text. */
function Marked({ text, find }: { text: string; find: string }) {
  const words = find.split(/\s+/).filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  if (!words.length) return text
  const parts = text.split(new RegExp(`(${words.join("|")})`, "gi"))
  return parts.map((part, n) => (n % 2 ? <mark key={n} className="rounded-[3px] bg-(--tint) text-inherit">{part}</mark> : part))
}

/** Everything that was found, a list for each kind. */
function ParleyFound({ found, find, icons = {}, onNavigate }: { found: FormFound[]; /** What was looked for. It is marked in the results. */ find: string; icons?: Record<string, React.ReactNode>; onNavigate?: (href: string) => void }) {
  const [open, setOpen] = React.useState<string[]>([])
  const groups = [...new Set(found.map((one) => one.group))]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-7">
      {groups.map((group) => {
        const all = found.filter((one) => one.group === group)
        const list = open.includes(group) ? all : all.slice(0, PAGE)
        return (
          <section key={group} aria-label={group} className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
            <h2 className="text-[15px] font-medium">
              {group} <span className="font-normal text-ink-2 tabular-nums">{all.length}</span>
            </h2>
            <ul className="divide-y divide-line overflow-hidden rounded-(--card-radius) border border-line bg-surface">
              {list.map((one) => (
                <li key={one.id}>
                  <a href={one.href} onClick={(event) => followLink(event, one.href, onNavigate)} className="flex min-h-13 items-center gap-3 px-4 py-2.5 hover:bg-hover/50 focus-ring-inset [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-2">
                    {icons[group]}
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block wrap-anywhere"><Marked text={one.title} find={find} /></span>
                      {one.detail && <span className="block text-[13px] wrap-anywhere text-ink-2"><Marked text={one.detail} find={find} /></span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {all.length > list.length && <ParleyButton kind="quiet" size="sm" className="justify-self-start" onClick={() => setOpen([...open, group])}>Show {all.length - list.length} more</ParleyButton>}
          </section>
        )
      })}
    </div>
  )
}

export { ParleyFound }

"use client"

import * as React from "react"

import { useAnswer } from "@/lib/block-hooks"
import { findIn, type FormFound } from "@/lib/form-home"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { parleyLook } from "@/components/parley/look"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

const EACH = 5

/** Things that were found, by group, in the order the groups come. */
const byGroup = (found: FormFound[]) => [...new Set(found.map((one) => one.group))].map((group) => ({ group, items: found.filter((one) => one.group === group) }))

/** Finds anything from anywhere: a form, a question, a person, what someone said, or a page. */
function ParleySearchDialog({ open, onOpenChange, items, start = [], onFind, icons = {}, allHref, onNavigate }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** What this page knows already. */
  items: FormFound[]
  /** What shows before anyone types, such as the last forms. */
  start?: FormFound[]
  /** Asks the server for the rest, such as people and answers. */
  onFind?: (text: string) => Promise<FormFound[]>
  /** An icon for each group. */
  icons?: Record<string, React.ReactNode>
  /** The page with everything that was found. */
  allHref?: (text: string) => string
  onNavigate: (href: string) => void
}) {
  const [text, setText] = React.useState("")
  const words = text.trim()
  const more = useAnswer<FormFound[]>(onFind && open && words.length > 1 ? words : "", () => onFind!(words), "The search did not work.", 200)
  const found = words ? [...findIn(items, words), ...(more.data ?? [])] : start
  const go = (href: string) => {
    change(false)
    onNavigate(href)
  }
  function change(next: boolean) {
    if (!next) setText("")
    onOpenChange(next)
  }
  return (
    <CommandDialog open={open} onOpenChange={change} title="Search" description="Find a form, a question, a person, an answer or a page." shouldFilter={false} className={cn(parleyLook, "rounded-[16px]")}>
      <CommandInput value={text} onValueChange={setText} placeholder="Search everything" className="text-[16px] md:text-[15px]" />
      <CommandList className="max-h-[min(440px,60dvh)] p-1.5">
        {!more.loading && !more.error && <CommandEmpty>{words ? `Nothing has “${words}”.` : "Start typing."}</CommandEmpty>}
        {byGroup(found).map(({ group, items: list }) => (
          <CommandGroup key={group} heading={group}>
            {list.slice(0, words ? EACH : undefined).map((one) => (
              <CommandItem key={one.id} value={one.id} onSelect={() => go(one.href)}>
                {icons[group]}
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate">{one.title}</span>
                  {one.detail && <span className="block truncate text-[12.5px] text-ink-2">{one.detail}</span>}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {more.error && (
          <p role="alert" className="flex items-center justify-between gap-3 px-2 py-2 text-[13px] text-ink-2">
            We could not look in people and answers.
            <button type="button" onClick={more.retry} className="cursor-pointer rounded-[6px] font-medium text-ink underline underline-offset-4 focus-ring">Try again</button>
          </p>
        )}
        {more.loading && <p role="status" className="px-2 py-3 text-[13px] text-ink-2">Looking in people and answers</p>}
        {allHref && words && found.length > 0 && (
          <CommandItem value="all-of-it" onSelect={() => go(allHref(words))} className="mt-1 border-t border-line">
            <ArrowRightIcon />
            See everything with “{words}”
          </CommandItem>
        )}
      </CommandList>
    </CommandDialog>
  )
}

export { byGroup, ParleySearchDialog }

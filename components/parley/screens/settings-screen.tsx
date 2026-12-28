"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { followLink } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleySettingsNav, type ParleySection } from "@/components/parley/blocks/settings"

/** The settings: their pages in a list, with the open one beside it. On a phone the list is a page of its own. */
function ParleySettingsScreen({ sections, active, indexHref, onNavigate, children }: { sections: ParleySection[]; /** The page that is open. Leave it out for the list, which a wide window shows with the first page. */ active?: string; indexHref: string; onNavigate?: (href: string) => void; children: React.ReactNode }) {
  const root = React.useRef<HTMLElement>(null)
  useKeepFocus(root)
  const section = sections.find((one) => one.id === active) ?? sections[0]
  return (
    <main ref={root} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[1020px] px-4 pt-6 pb-14 md:px-8 md:pt-10">
        {/* On a phone the list has the page to itself, so its name is the heading there. */}
        {!active && <h1 className="text-[26px] leading-9 font-medium tracking-[-0.02em] md:hidden">Settings</h1>}
        <p className="text-[26px] leading-9 font-medium tracking-[-0.02em] max-md:hidden">Settings</p>
        <div className="mt-6 grid gap-10 md:grid-cols-[190px_minmax(0,1fr)] max-md:mt-0">
          <ParleySettingsNav sections={sections} active={section.id} onNavigate={onNavigate} className="max-md:hidden" />
          {!active && <ParleySettingsNav large sections={sections} onNavigate={onNavigate} className="mt-5 md:hidden" />}
          <div className={cn("min-w-0", !active && "max-md:hidden")}>
            <a href={indexHref} onClick={(event) => followLink(event, indexHref, onNavigate)} className="-ms-2 mb-2 flex h-10 w-fit items-center gap-2 rounded-[10px] px-2 text-ink-2 hover:bg-hover hover:text-ink focus-ring md:hidden [&_svg]:size-4">
              <ArrowLeftIcon />
              Settings
            </a>
            <h1 className="mb-6 text-[20px] leading-9 font-medium tracking-[-0.01em]">{section.label}</h1>
            <div className="grid gap-9">{children}</div>
          </div>
        </div>
      </div>
    </main>
  )
}

export { ParleySettingsScreen }

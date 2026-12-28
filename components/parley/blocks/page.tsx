"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { followLink } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { CheckIcon } from "@/components/icons/check"
import { ParleyButton } from "@/components/parley/ui/button"

/** A page beside the panel: its title, the one thing to do on it, and what is in it. */
function ParleyPage({ title, description, action, wide = false, className, children }: { title: string; description?: React.ReactNode; action?: React.ReactNode; /** Room for a table or cards. */ wide?: boolean; className?: string; children?: React.ReactNode }) {
  const root = React.useRef<HTMLElement>(null)
  useKeepFocus(root)
  return (
    <main ref={root} className={cn("min-h-0 min-w-0 flex-1 overflow-y-auto", className)}>
      <div className={cn("mx-auto grid w-full grid-cols-1 gap-6 px-4 pt-6 pb-14 md:px-8 md:pt-10", wide ? "max-w-[1140px]" : "max-w-[820px]")}>
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="grid min-w-0 gap-1">
            <h1 className="min-w-0 text-[26px] leading-9 font-medium tracking-[-0.02em] wrap-anywhere">{title}</h1>
            {description && <p className="max-w-[60ch] text-[15px] text-ink-2">{description}</p>}
          </div>
          {action}
        </header>
        {children}
      </div>
    </main>
  )
}

/** A page without the panel: a way back, a title, and what there is to do. */
function ParleyAlonePage({ title, backHref, back, held = false, narrow = false, onNavigate, children }: { title: string; backHref: string; /** The words of the way back. */ back: string; /** They must not leave now. */ held?: boolean; narrow?: boolean; onNavigate?: (href: string) => void; children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-page px-4 py-5 sm:px-8">
      <a href={backHref} aria-disabled={held || undefined} onClick={(event) => (held ? event.preventDefault() : followLink(event, backHref, onNavigate))} className="flex h-10 w-fit items-center gap-2 rounded-[10px] px-3 text-ink-2 hover:bg-hover hover:text-ink focus-ring aria-disabled:opacity-50 print:hidden">
        <ArrowLeftIcon aria-hidden className="size-4" />
        {back}
      </a>
      <div className={cn("mx-auto grid grid-cols-[minmax(0,1fr)] gap-8 pt-6 pb-16", narrow ? "max-w-[640px]" : "max-w-[920px]")}>
        <h1 className="text-[30px] leading-tight font-medium tracking-[-0.02em]">{title}</h1>
        {children}
      </div>
    </main>
  )
}

/** The last page of something: it worked, and where to go now. */
function ParleyDonePage({ title, text, href, action, onNavigate }: { title: string; text: string; href: string; action: string; onNavigate?: (href: string) => void }) {
  const heading = React.useRef<HTMLHeadingElement>(null)
  React.useEffect(() => heading.current?.focus(), [])
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 bg-page p-6 text-center">
      <span aria-hidden className="mb-2 grid size-16 place-items-center rounded-full bg-ok/14 text-ok-ink">
        <CheckIcon className="size-7" />
      </span>
      <h1 ref={heading} tabIndex={-1} className="text-[28px] leading-tight font-medium tracking-[-0.02em] outline-none">{title}</h1>
      <p className="max-w-[44ch] text-[15px] text-ink-2">{text}</p>
      <ParleyButton asChild size="lg" className="mt-4">
        <a href={href} onClick={(event) => followLink(event, href, onNavigate)}>{action}</a>
      </ParleyButton>
    </main>
  )
}

export { ParleyAlonePage, ParleyDonePage, ParleyPage }

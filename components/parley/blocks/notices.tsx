"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import type { FormNotice } from "@/lib/form-home"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { ClockIcon } from "@/components/icons/clock"
import { PencilIcon } from "@/components/icons/pencil"
import { PlugIcon } from "@/components/icons/plug"
import { UsersIcon } from "@/components/icons/users"

const KINDS: Record<FormNotice["kind"], { icon: React.ReactNode; tone: string }> = {
  failed: { icon: <PlugIcon />, tone: "bg-danger/12 text-danger-ink" },
  ending: { icon: <ClockIcon />, tone: "bg-warn/14 text-warn-ink" },
  full: { icon: <UsersIcon />, tone: "bg-warn/14 text-warn-ink" },
  changed: { icon: <PencilIcon />, tone: "bg-(--tint) text-(--tint-ink)" },
}

/** What needs a look today. Each goes to the page where it is put right. */
function ParleyNotices({ notices, hrefOf, onNavigate }: { notices: FormNotice[]; hrefOf: (notice: FormNotice) => string; onNavigate?: (href: string) => void }) {
  return (
    <ul aria-label="Needs a look" className="grid gap-2">
      {notices.map((one) => {
        const href = hrefOf(one)
        return (
          <li key={one.id}>
            <a href={href} onClick={(event) => followLink(event, href, onNavigate)} className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3.5 hover:border-line-strong focus-ring">
              <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-[10px] [&_svg]:size-4", KINDS[one.kind].tone)}>{KINDS[one.kind].icon}</span>
              <span className="min-w-0 flex-1 leading-snug">
                <span className="block font-medium">{one.title}</span>
                <span className="block text-[13px] wrap-anywhere text-ink-2">{one.text}</span>
              </span>
              <ArrowRightIcon aria-hidden play="none" className="size-4 shrink-0 text-ink-3 rtl:-scale-x-100" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}

export { ParleyNotices }

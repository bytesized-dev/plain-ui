"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Switch } from "@/components/ui/switch"

/** A line that turns something on or off, with what it does under it. */
function ParleySwitchRow({ label, hint, checked, onCheckedChange, disabled, className }: { label: string; hint?: React.ReactNode; checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean; className?: string }) {
  const id = React.useId()
  return (
    <div className={cn("flex items-start justify-between gap-4 py-1.5", className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-[14px]">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="mt-0.5 text-[13px] leading-snug text-ink-2">
            {hint}
          </p>
        )}
      </div>
      <Switch id={id} aria-describedby={hint ? `${id}-hint` : undefined} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} className="mt-0.5" />
    </div>
  )
}

export { ParleySwitchRow }

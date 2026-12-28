"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/** Exactly one of a few, all in sight. An option with an `icon` shows only that, and its label is read out. */
function ParleySegment<T extends string>({ options, value, onValueChange, label, className }: { options: { value: T; label: string; icon?: React.ReactNode }[]; value: T; onValueChange: (value: T) => void; label: string; className?: string }) {
  return (
    <ToggleGroup type="single" aria-label={label} value={value} onValueChange={(next) => next && onValueChange(next as T)} className={cn("rounded-[11px]", className)}>
      {options.map((option) => (
        <ToggleGroupItem key={option.value} value={option.value} aria-label={option.icon ? option.label : undefined} title={option.icon ? option.label : undefined} className="flex-auto rounded-[8px]">
          {option.icon ?? option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export { ParleySegment }

"use client"

import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/icons/check"

type ParleyChip = { id: string; label: string; hint?: string }

const chipClasses =
  "group/chip inline-flex min-h-10 items-center gap-2 rounded-[11px] border border-line-strong bg-surface px-4 py-2 text-start text-[14px] font-medium text-ink transition-colors duration-(--motion-fast) ease-plain hover:bg-hover focus-ring data-[state=on]:border-brand data-[state=on]:bg-(--tint) data-[state=on]:text-(--tint-ink)"

function Chips({ chips }: { chips: ParleyChip[] }) {
  return chips.map((chip) => (
    <ToggleGroupPrimitive.Item key={chip.id} value={chip.id} className={chipClasses}>
      <span className="min-w-0">
        <span className="block">{chip.label}</span>
        {chip.hint && <span className="mt-0.5 block text-[13px] font-normal text-ink-2 group-data-[state=on]/chip:text-(--tint-ink)">{chip.hint}</span>}
      </span>
      <CheckIcon aria-hidden play="none" className="ms-auto size-4 shrink-0 opacity-0 group-data-[state=on]/chip:opacity-100" />
    </ToggleGroupPrimitive.Item>
  ))
}

/** Pick any number of answers. */
function ParleyChips({ chips, value, onValueChange, label, className }: { chips: ParleyChip[]; value: string[]; onValueChange: (ids: string[]) => void; label: string; className?: string }) {
  return (
    <ToggleGroupPrimitive.Root type="multiple" aria-label={label} value={value} onValueChange={onValueChange} className={cn("flex flex-wrap gap-2", className)}>
      <Chips chips={chips} />
    </ToggleGroupPrimitive.Root>
  )
}

/** Pick exactly one answer. */
function ParleyChoice({ chips, value, onValueChange, label, className }: { chips: ParleyChip[]; value: string; onValueChange: (id: string) => void; label: string; className?: string }) {
  return (
    <ToggleGroupPrimitive.Root type="single" aria-label={label} value={value} onValueChange={(next) => next && onValueChange(next)} className={cn("flex flex-wrap gap-2", className)}>
      <Chips chips={chips} />
    </ToggleGroupPrimitive.Root>
  )
}

export { ParleyChips, ParleyChoice, type ParleyChip }

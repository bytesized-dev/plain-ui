"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { parleyLook } from "@/components/parley/look"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type ParleyOption = { value: string; label: string; icon?: React.ReactNode }

/** Pick one from a list. Give it a `label`. With `show` the label stands over it. */
function ParleySelect({ options, label, show = false, id: given, placeholder, className, ...props }: Omit<React.ComponentProps<typeof Select>, "children"> & { options: ParleyOption[]; /** Leave it out when a <label> points at the `id`. */ label?: string; show?: boolean; id?: string; placeholder?: string; className?: string }) {
  const made = React.useId()
  const id = given ?? made
  const field = (
    <Select {...props}>
      <SelectTrigger id={id} aria-label={show ? undefined : label} className={cn("min-w-0", show && "w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={cn(parleyLook, "max-w-[min(420px,90vw)]")}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="min-h-9">
            {option.icon}
            <span className="truncate">{option.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
  if (!show) return field
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="text-[13.5px] font-medium text-ink">
        {label}
      </label>
      {field}
    </div>
  )
}

export { ParleySelect, type ParleyOption }

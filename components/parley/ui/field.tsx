"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { SearchIcon } from "@/components/icons/search"
import { FieldError } from "@/components/ui/field"
import { fieldClasses } from "@/components/ui/input"

type Shared = {
  label: string
  /** Hides the label from sight, for a field whose place already says it. It is still read out. */
  hideLabel?: boolean
  hint?: React.ReactNode
  error?: React.ReactNode
  /** Across from the label, such as how many letters are left. */
  aside?: React.ReactNode
  className?: string
}

function Frame({ id, label, hideLabel, hint, error, aside, className, children }: Shared & { id: string; children: React.ReactNode }) {
  return (
    <div className={cn("grid min-w-0 content-start gap-1.5", className)}>
      <div className={cn("flex items-baseline justify-between gap-3", hideLabel && "sr-only")}>
        <label htmlFor={id} className="text-[13.5px] font-medium text-ink">
          {label}
        </label>
        {aside && <span className="text-[13px] text-ink-2">{aside}</span>}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-help`} className="text-[13px] leading-snug text-ink-2">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  )
}

const describedBy = (id: string, hint: unknown, error: unknown) => (error ? `${id}-error` : hint ? `${id}-help` : undefined)

/** One line of text with its label, a hint and an error. `before` stands inside the box, such as the start of an address. */
function ParleyField({ label, hideLabel, hint, error, aside, before, className, inputClassName, id: given, ...props }: Omit<React.ComponentProps<"input">, "size"> & Shared & { before?: string; inputClassName?: string }) {
  const made = React.useId()
  const id = given ?? made
  const input = <input id={id} aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)} className={cn(fieldClasses, "h-(--control) px-3", before && "rounded-s-none", inputClassName)} {...props} />
  return (
    <Frame {...{ id, label, hideLabel, hint, error, aside, className }}>
      {before ? (
        <div className="flex min-w-0">
          <span aria-hidden className="flex max-w-[55%] items-center truncate rounded-s-lg border border-e-0 border-line-field bg-fill px-3 text-ink-2">
            <span className="truncate">{before}</span>
          </span>
          {input}
        </div>
      ) : (
        input
      )}
    </Frame>
  )
}

/** The same for more than one line. It grows with the text up to a height, then scrolls. */
function ParleyTextArea({ label, hideLabel, hint, error, aside, className, inputClassName, id: given, ...props }: React.ComponentProps<"textarea"> & Shared & { inputClassName?: string }) {
  const made = React.useId()
  const id = given ?? made
  return (
    <Frame {...{ id, label, hideLabel, hint, error, aside, className }}>
      <textarea id={id} rows={3} aria-invalid={!!error || undefined} aria-describedby={describedBy(id, hint, error)} className={cn(fieldClasses, "field-sizing-content max-h-72 min-h-20 resize-none px-3 py-2 leading-relaxed", inputClassName)} {...props} />
    </Frame>
  )
}

/** Narrows a list while someone types. */
function ParleySearch({ label, className, ...props }: Omit<React.ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <SearchIcon aria-hidden play="none" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
      <input type="search" aria-label={label} placeholder={label} className={cn(fieldClasses, "h-(--control) ps-9 pe-3 [&::-webkit-search-cancel-button]:hidden")} {...props} />
    </div>
  )
}

export { ParleyField, ParleySearch, ParleyTextArea }

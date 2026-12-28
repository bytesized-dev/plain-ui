"use client"

import * as React from "react"

import { isHex } from "@/lib/form-model"
import { fieldClasses } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** A colour: press the square to pick one, or type it. With `swatches` your own colours are one press away. */
function ParleyColor({ label, value, onValueChange, swatches }: { label: string; value: string; onValueChange: (color: string) => void; /** As #rrggbb. */ swatches?: string[] }) {
  const [typed, setTyped] = React.useState<string>()
  const id = React.useId()
  const row = (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="min-w-0 truncate">
        {label}
      </label>
      <span className="flex shrink-0 items-center gap-1.5">
        <input type="color" aria-label={`Pick the colour: ${label}`} value={value} onChange={(event) => (setTyped(undefined), onValueChange(event.target.value))} className="size-(--control) cursor-pointer appearance-none overflow-hidden rounded-lg border border-line-field bg-transparent p-0 focus-ring [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0" />
        <input
          id={id}
          value={typed ?? value}
          spellCheck={false}
          maxLength={7}
          aria-invalid={(typed !== undefined && !isHex(typed)) || undefined}
          onChange={(event) => {
            const text = event.target.value.trim()
            const color = (text.startsWith("#") ? text : `#${text}`).toLowerCase()
            setTyped(isHex(color) ? undefined : event.target.value)
            if (isHex(color)) onValueChange(color)
          }}
          onBlur={() => setTyped(undefined)}
          className={cn(fieldClasses, "h-(--control) w-24 px-2.5 font-mono text-[13px] md:text-[13px]")}
        />
      </span>
    </div>
  )
  if (!swatches?.length) return row
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
      {row}
      <div role="group" aria-label={`${label}, from your colours`} className="flex flex-wrap justify-end gap-1">
        {swatches.map((color) => (
          <button key={color} type="button" aria-label={color} aria-pressed={color === value} onClick={() => (setTyped(undefined), onValueChange(color))} className="grid size-6 cursor-pointer place-items-center rounded-full focus-ring">
            <span style={{ background: color }} className={cn("size-4.5 rounded-full border border-line-strong", color === value && "shadow-[0_0_0_2px_var(--surface),0_0_0_3.5px_var(--ink)]")} />
          </button>
        ))}
      </div>
    </div>
  )
}

export { ParleyColor }

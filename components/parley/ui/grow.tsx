"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** A text that is edited where it stands. It has no box, and takes as many lines as it needs in every browser. */
function ParleyGrow({ label, value, onValueChange, lines = false, className, onKeyDown, ...props }: Omit<React.ComponentProps<"textarea">, "value" | "onChange"> & { label: string; value: string; onValueChange: (value: string) => void; /** Enter makes a new line. Without it, Enter does nothing. */ lines?: boolean }) {
  const same = "[grid-area:1/1] w-full min-w-0 whitespace-pre-wrap break-words [font:inherit] tracking-[inherit]"
  return (
    <span className={cn("grid w-full min-w-0", className)}>
      {/* An unseen copy makes the row as high as the text. */}
      <span aria-hidden className={cn(same, "invisible")}>{value || props.placeholder}{"\u200b"}</span>
      <textarea
        aria-label={label}
        rows={1}
        value={value}
        onChange={(event) => onValueChange(lines ? event.target.value : event.target.value.replace(/\s*\n\s*/g, " "))}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.key === "Enter" && !lines && !event.nativeEvent.isComposing) event.preventDefault()
        }}
        className={cn(same, "resize-none overflow-hidden rounded-[6px] bg-transparent p-0 text-inherit outline-none placeholder:text-ink-3 focus-visible:shadow-[0_0_0_4px_var(--hover)] forced-colors:focus-visible:outline-2")}
        style={{ textAlign: "inherit" }}
        {...props}
      />
    </span>
  )
}

export { ParleyGrow }

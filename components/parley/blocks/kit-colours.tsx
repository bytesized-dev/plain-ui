"use client"

import * as React from "react"

import { readColours } from "@/lib/form-kit"
import { cn } from "@/lib/utils"
import { XIcon } from "@/components/icons/x"
import { ParleyButton } from "@/components/parley/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const MOST = 10

/** The colours of a brand. Add one, or paste a whole list from a style guide. */
function ParleyKitColours({ colours, onChange, className }: { colours: string[]; onChange: (colours: string[]) => void; className?: string }) {
  const [text, setText] = React.useState("")
  const [error, setError] = React.useState("")
  const field = React.useRef<HTMLInputElement>(null)
  const id = React.useId()
  function add(event: React.FormEvent) {
    event.preventDefault()
    const found = readColours(text)
    const next = [...new Set([...colours, ...found])]
    if (!found.length) setError("Write a colour such as #1f6a70.")
    else if (next.length > MOST) setError(`A kit has room for ${MOST} colours.`)
    else {
      setError("")
      setText("")
      onChange(next)
    }
    field.current?.focus()
  }
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-3", className)}>
      {colours.length > 0 && (
        <ul aria-label="Colours of your brand" className="flex flex-wrap gap-2">
          {colours.map((color) => (
            <li key={color} className="flex h-8 items-center gap-1.5 rounded-full border border-line ps-1.5 pe-1 font-mono text-[12.5px]">
              <span aria-hidden style={{ background: color }} className="size-5 rounded-full border border-line-strong" />
              {color}
              <button
                type="button"
                aria-label={`Take out ${color}`}
                onClick={() => {
                  onChange(colours.filter((one) => one !== color))
                  field.current?.focus()
                }}
                className="grid size-6 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-3"
              >
                <XIcon />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form noValidate onSubmit={add} className="flex gap-2">
        <Input ref={field} aria-label="Add colours" aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : undefined} value={text} spellCheck={false} placeholder="#1f6a70, #f2b33d" onChange={(event) => (setText(event.target.value), setError(""))} className="min-w-0 flex-1" />
        <ParleyButton type="submit" kind="outline">Add</ParleyButton>
      </form>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  )
}

export { ParleyKitColours }

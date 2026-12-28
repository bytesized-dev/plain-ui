"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormColumn } from "@/lib/form-answers"
import type { FormColumns } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowDownIcon } from "@/components/icons/arrow-down"
import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { GripVerticalIcon } from "@/components/icons/grip-vertical"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleyKind } from "@/components/parley/ui/kind"
import { FieldError } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

/** Which columns the answers have, and in what order. A line is dragged by its handle, or moved with its arrows. */
function ParleyColumns({ open, onOpenChange, columns, onSave }: { open: boolean; onOpenChange: (open: boolean) => void; columns: FormColumn[]; onSave: (columns: FormColumns) => SaveAnswer }) {
  return (
    <ParleyDialog open={open} onOpenChange={onOpenChange} title="Columns" description="For the table, and for the file you download." className="sm:max-w-[480px]">
      {/* It starts over from what is saved each time it opens. */}
      <Editor columns={columns} onSave={onSave} onDone={() => onOpenChange(false)} />
    </ParleyDialog>
  )
}

function Editor({ columns, onSave, onDone }: { columns: FormColumn[]; onSave: (columns: FormColumns) => SaveAnswer; onDone: () => void }) {
  const [list, setList] = React.useState(columns)
  const [drag, setDrag] = React.useState("")
  const [said, setSaid] = React.useState("")
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const rows = React.useRef<HTMLUListElement>(null)

  function move(id: string, to: number) {
    const from = list.findIndex((one) => one.id === id)
    if (to < 0 || to >= list.length || to === from) return
    setList(list.toSpliced(from, 1).toSpliced(to, 0, list[from]))
    setSaid(`${list[from].title}, place ${to + 1} of ${list.length}`)
  }
  function dragTo(id: string, y: number) {
    const to = [...(rows.current?.children ?? [])].findIndex((row) => {
      const { top, bottom } = row.getBoundingClientRect()
      return y >= top && y < bottom
    })
    if (to >= 0) move(id, to)
  }
  /* The window listens, because the handle itself moves in the page while its line is dragged. */
  const follow = React.useEffectEvent((event: PointerEvent) => dragTo(drag, event.clientY))
  React.useEffect(() => {
    if (!drag) return
    const stop = new AbortController()
    window.addEventListener("pointermove", (event) => follow(event), { signal: stop.signal })
    for (const end of ["pointerup", "pointercancel"]) window.addEventListener(end, () => setDrag(""), { signal: stop.signal })
    return () => stop.abort()
  }, [drag])
  async function save() {
    if (pending) return
    setPending(true)
    setError("")
    const done = await attempt(() => onSave({ order: list.map((one) => one.id), hide: list.filter((one) => !one.on).map((one) => one.id) }), "It was not saved. Try again.")
    setPending(false)
    if (done.ok) onDone()
    else setError(done.message)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ul ref={rows} aria-label="Columns" className="-mx-1 grid max-h-[50dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto px-1">
        {list.map((column, n) => (
          <li key={column.id} className={cn("flex min-h-12 items-center gap-2 border-b border-line last:border-b-0", drag === column.id && "bg-(--tint)")}>
            <span
              aria-hidden
              title="Drag to move"
              onPointerDown={(event) => {
                if (event.button) return
                event.preventDefault()
                setDrag(column.id)
              }}
              className="grid h-10 w-6 shrink-0 cursor-grab touch-none place-items-center text-ink-3 active:cursor-grabbing"
            >
              <GripVerticalIcon play="none" className="size-4" />
            </span>
            {column.question && <ParleyKind kind={column.question.kind} />}
            <span className={cn("min-w-0 flex-1 truncate", !column.on && "text-ink-2")} title={column.title}>{column.title}</span>
            <ParleyIconButton label={`Move ${column.title} up`} size="sm" aria-disabled={n === 0} className="aria-disabled:opacity-40" onClick={() => move(column.id, n - 1)}>
              <ArrowUpIcon />
            </ParleyIconButton>
            <ParleyIconButton label={`Move ${column.title} down`} size="sm" aria-disabled={n === list.length - 1} className="aria-disabled:opacity-40" onClick={() => move(column.id, n + 1)}>
              <ArrowDownIcon />
            </ParleyIconButton>
            <Switch aria-label={`Show ${column.title}`} checked={column.on} onCheckedChange={(on) => setList(list.map((one) => (one.id === column.id ? { ...one, on } : one)))} />
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">{said}</p>
      <FieldError>{error}</FieldError>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <ParleyButton kind="outline" onClick={onDone}>Cancel</ParleyButton>
        <ParleyButton pending={pending} onClick={save}>Save</ParleyButton>
      </div>
    </div>
  )
}

export { ParleyColumns }

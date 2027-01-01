"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"

type ParleyBinned = { id: string; name: string; answers: number; /** In words, such as "2 days ago". */ deleted: string; /** Days until it is gone for good. */ left: number; cover?: React.ReactNode }

const forms = (n: number) => (n === 1 ? "1 form" : `${n} forms`)
const answers = (n: number) => (n === 1 ? "1 answer" : `${n.toLocaleString("en-US")} answers`)

/** What was thrown away: bring it back, or delete it for good. */
function ParleyBin({ items, onRestore, onDelete }: { items: ParleyBinned[]; onRestore: (ids: string[]) => SaveAnswer; onDelete: (ids: string[]) => SaveAnswer }) {
  const [marked, setMarked] = React.useState<string[]>([])
  const [asking, setAsking] = React.useState<string[]>()
  /* Kept while the window closes, so its words stay. */
  const [last, setLast] = React.useState<string[]>([])
  if (asking && asking !== last) setLast(asking)
  const [pending, setPending] = React.useState("")
  const [error, setError] = React.useState("")
  const picked = marked.filter((id) => items.some((one) => one.id === id))
  const about = items.filter((one) => last.includes(one.id))
  const lost = about.reduce((sum, one) => sum + one.answers, 0)

  async function restore(ids: string[], from: string) {
    if (pending) return
    setPending(from)
    setError("")
    const done = await attempt(() => onRestore(ids), "It did not work. Try again.")
    setPending("")
    if (!done.ok) setError(done.message)
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex min-h-(--control) flex-wrap items-center gap-2">
        <label className="me-auto flex min-h-(--control) cursor-pointer items-center gap-3 ps-4 text-ink-2">
          <Checkbox aria-label={`Pick all ${items.length}`} checked={picked.length === items.length ? true : picked.length ? "indeterminate" : false} onCheckedChange={(on) => setMarked(on === true ? items.map((one) => one.id) : [])} />
          <span role="status">{picked.length ? `${picked.length} picked` : `Pick all ${items.length}`}</span>
        </label>
        {picked.length > 0 && (
          <>
            <ParleyButton kind="outline" pending={pending === "many"} onClick={() => void restore(picked, "many")}>Bring back</ParleyButton>
            <ParleyButton kind="outline" className="text-danger-ink" onClick={() => setAsking(picked)}>Delete for good</ParleyButton>
          </>
        )}
      </div>
      <FieldError>{error}</FieldError>
      <ul aria-label="In the bin" className="divide-y divide-line overflow-hidden rounded-(--card-radius) border border-line bg-surface">
        {items.map((one) => (
          <li key={one.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
            <Checkbox aria-label={`Pick ${one.name}`} checked={picked.includes(one.id)} onCheckedChange={(on) => setMarked(on === true ? [...picked, one.id] : picked.filter((id) => id !== one.id))} />
            {one.cover && <span aria-hidden className="w-36 shrink-0 overflow-hidden rounded-[10px] border border-line max-sm:hidden">{one.cover}</span>}
            <span className="min-w-0 flex-1 basis-40 leading-snug">
              <span className="block font-medium wrap-anywhere">{one.name}</span>
              <span className="block text-[13px] text-ink-2">
                {answers(one.answers)}. Deleted {one.deleted}, gone {one.left === 0 ? "today" : one.left === 1 ? "tomorrow" : `in ${one.left} days`}.
              </span>
            </span>
            <span className="flex gap-2 max-sm:ps-7">
              <ParleyButton kind="outline" size="sm" pending={pending === one.id} aria-label={`Bring back ${one.name}`} onClick={() => void restore([one.id], one.id)}>Bring back</ParleyButton>
              <ParleyButton kind="quiet" size="sm" aria-label={`Delete ${one.name} for good`} className="text-danger-ink" onClick={() => setAsking([one.id])}>Delete</ParleyButton>
            </span>
          </li>
        ))}
      </ul>
      <ParleyConfirm
        open={!!asking}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title={about.length === 1 ? `Delete ${about[0].name} for good?` : `Delete ${forms(about.length)} for good?`}
        description={`${lost ? `${answers(lost)} go with ${about.length === 1 ? "it" : "them"}. ` : ""}This can't be undone.`}
        action="Delete for good"
        onConfirm={() => onDelete(asking!)}
      />
    </div>
  )
}

export { ParleyBin, type ParleyBinned }

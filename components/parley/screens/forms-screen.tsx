"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormState } from "@/lib/form-model"
import { FolderIcon } from "@/components/icons/folder"
import { LayersIcon } from "@/components/icons/layers"
import { ListIcon } from "@/components/icons/list"
import { PlusIcon } from "@/components/icons/plus"
import { TrashIcon } from "@/components/icons/trash"
import { XIcon } from "@/components/icons/x"
import { ParleyForms, type ParleyFormActions, type ParleyFormItem } from "@/components/parley/blocks/forms"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySearch } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { toast } from "@/components/ui/toast"

/** What can be done with many forms at once. */
type ParleyManyForms = { onMove: (ids: string[], spaceId: string) => SaveAnswer; onClosed: (ids: string[], closed: boolean) => SaveAnswer; onDelete: (ids: string[]) => SaveAnswer }

const ORDERS = {
  changed: { label: "Last changed", sort: () => 0 },
  name: { label: "Name", sort: (a: ParleyFormItem, b: ParleyFormItem) => a.name.localeCompare(b.name) },
  answers: { label: "Most answers", sort: (a: ParleyFormItem, b: ParleyFormItem) => b.answers - a.answers },
}
type Order = keyof typeof ORDERS

/** The forms of the workspace or of one space, with a search and a filter. */
function ParleyFormsScreen({
  title = "Forms",
  action,
  forms,
  view,
  onViewChange,
  onNew,
  many,
  binHref,
  ...actions
}: ParleyFormActions & {
  title?: string
  /** Beside the title, such as the menu of a space. */
  action?: React.ReactNode
  /** The one that was changed last first. */
  forms: ParleyFormItem[]
  view: "cards" | "lines"
  onViewChange: (view: "cards" | "lines") => void
  /** Leave it out for someone who may only look. */
  onNew?: () => void
  /** Leave it out, and forms can't be picked. */
  many?: ParleyManyForms
  /** Where deleted forms wait. */
  binHref?: string
}) {
  const [query, setQuery] = React.useState("")
  const [state, setState] = React.useState<FormState | "all">("all")
  const [order, setOrder] = React.useState<Order>("changed")
  const [marked, setMarked] = React.useState<string[]>([])
  const list = React.useRef<HTMLDivElement>(null)
  useKeepFocus(list)
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = forms.filter((form) => (state === "all" || form.state === state) && words.every((word) => form.name.toLowerCase().includes(word))).toSorted(ORDERS[order].sort)
  /* A form that a filter took away is not picked any more, so nothing happens out of sight. */
  const picked = marked.filter((id) => shown.some((form) => form.id === id))
  return (
    <ParleyPage
      wide
      title={title}
      action={
        <div className="flex items-center gap-2">
          {action}
          {binHref && (
            <ParleyIconButton label="Bin" asChild>
              <a href={binHref} onClick={(event) => followLink(event, binHref, actions.onNavigate)}><TrashIcon /></a>
            </ParleyIconButton>
          )}
          {onNew && (
            <ParleyButton onClick={onNew}>
              <PlusIcon />
              New form
            </ParleyButton>
          )}
        </div>
      }
    >
      {forms.length === 0 ? (
        <ParleyEmpty title="No forms here yet" art={<ParleyArt src="art:tiles" />} action={onNew && <ParleyButton onClick={onNew}>Make a form</ParleyButton>}>
          {onNew ? "Start from a template, paste your questions, or say what you want to know." : "Nobody shared one with you. Ask an admin to let you into a space."}
        </ParleyEmpty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <ParleySearch label="Search your forms" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 basis-40 sm:max-w-72" />
            <ParleySelect label="Which forms" options={[{ value: "all", label: "All forms" }, { value: "live", label: "Open" }, { value: "draft", label: "Drafts" }, { value: "soon", label: "Opens later" }, { value: "closed", label: "Closed" }]} value={state} onValueChange={(next) => setState(next as FormState)} />
            <ParleySelect label="Sort by" options={Object.entries(ORDERS).map(([value, { label }]) => ({ value, label }))} value={order} onValueChange={(next) => setOrder(next as Order)} className="w-40" />
            <ParleySegment label="Show as" className="ms-auto max-sm:hidden" options={[{ value: "cards", label: "Cards", icon: <LayersIcon /> }, { value: "lines", label: "Lines", icon: <ListIcon /> }]} value={view} onValueChange={onViewChange} />
          </div>
          <p role="status" className="sr-only">{words.length || state !== "all" ? `${shown.length} forms` : ""}</p>
          {shown.length ? (
            <div ref={list} className="grid grid-cols-[minmax(0,1fr)] gap-4">
              <ParleyForms forms={shown} view={view} picked={picked} onPick={many && setMarked} {...actions} />
              {many && picked.length > 0 && <ManyBar picked={shown.filter((form) => picked.includes(form.id))} spaces={actions.spaces ?? []} {...many} onClose={() => setMarked([])} />}
            </div>
          ) : (
            <ParleyEmpty
              title="No form fits"
              action={
                <ParleyButton
                  kind="outline"
                  onClick={() => {
                    setQuery("")
                    setState("all")
                  }}
                >
                  Show all forms
                </ParleyButton>
              }
            >
              Try another name, or look at all of them.
            </ParleyEmpty>
          )}
        </>
      )}
    </ParleyPage>
  )
}

/** Over the end of the list, for as long as something is picked. */
function ManyBar({ picked, spaces, onMove, onClosed, onDelete, onClose }: ParleyManyForms & { picked: ParleyFormItem[]; spaces: { id: string; name: string }[]; onClose: () => void }) {
  const [pending, setPending] = React.useState("")
  const ids = picked.map((form) => form.id)
  const out = picked.filter((form) => form.state !== "draft")
  const open = out.filter((form) => form.state !== "closed").map((form) => form.id)
  async function run(what: string, call: () => SaveAnswer) {
    if (pending) return
    setPending(what)
    const done = await attempt(call, "It did not work. Try again.")
    setPending("")
    if (done.ok) onClose()
    else toast.error(done.message)
  }
  return (
    <div role="group" aria-label="Forms you picked" className="sticky bottom-4 z-20 flex w-fit max-w-full flex-wrap items-center gap-2 justify-self-center rounded-[16px] border border-line bg-surface p-2 shadow-(--elev-pop)">
      <p role="status" className="px-2 text-ink-2">{picked.length} picked</p>
      {spaces.length > 1 && (
        <ParleyMenu>
          <ParleyMenuTrigger asChild>
            <ParleyButton kind="outline" size="sm" pending={pending === "move"}><FolderIcon />Move to</ParleyButton>
          </ParleyMenuTrigger>
          <ParleyMenuContent>
            {spaces.map((space) => <ParleyMenuItem key={space.id} onSelect={() => void run("move", () => onMove(ids, space.id))}><span className="truncate">{space.name}</span></ParleyMenuItem>)}
          </ParleyMenuContent>
        </ParleyMenu>
      )}
      {/* A draft was never open, so there is nothing to close. */}
      {open.length > 0 ? (
        <ParleyButton kind="outline" size="sm" pending={pending === "close"} onClick={() => void run("close", () => onClosed(open, true))}>Close to answers</ParleyButton>
      ) : (
        out.length > 0 && <ParleyButton kind="outline" size="sm" pending={pending === "close"} onClick={() => void run("close", () => onClosed(out.map((form) => form.id), false))}>Open again</ParleyButton>
      )}
      <ParleyButton kind="outline" size="sm" className="text-danger-ink" pending={pending === "bin"} onClick={() => void run("bin", () => onDelete(ids))}><TrashIcon />Move to the bin</ParleyButton>
      <ParleyIconButton label="Pick none" size="sm" onClick={onClose}><XIcon /></ParleyIconButton>
    </div>
  )
}

export { ParleyFormsScreen, type ParleyManyForms }

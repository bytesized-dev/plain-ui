"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import type { FormFilter, FormView } from "@/lib/form-model"
import { BookmarkIcon } from "@/components/icons/bookmark"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"

/** Two filters that show the same answers. The order of their parts and empty parts don't count. */
export const isSameFilter = (a: FormFilter, b: FormFilter) => {
  const text = (filter: FormFilter) => JSON.stringify(Object.entries(filter).filter(([, value]) => value).sort(([x], [y]) => x.localeCompare(y)))
  return text(a) === text(b)
}

/** Filters with a name, one press away. The one that is on can be renamed or taken away. */
function ParleySavedViews({ views, filter, onPick, onSave, onDelete }: { views: FormView[]; /** What the page shows now. */ filter: FormFilter; onPick: (filter: FormFilter) => void; /** Saves a new one, or an old one with a new name. A new one comes without an id. */ onSave: (view: Omit<FormView, "id"> & { id?: string }) => SaveAnswer; onDelete: (id: string) => SaveAnswer }) {
  const [asking, setAsking] = React.useState<"new" | "rename" | "delete">()
  const any = Object.values(filter).some(Boolean)
  const now = views.find((view) => isSameFilter(view.filter, filter))
  /* Kept while a dialog closes. */
  const [last, setLast] = React.useState(now)
  if (now && now !== last) setLast(now)
  const close = (open: boolean) => !open && setAsking(undefined)
  const pill = "inline-flex min-h-8 max-w-60 cursor-pointer items-center rounded-[9px] px-3 text-[13.5px] text-ink-2 hover:bg-hover hover:text-ink focus-ring aria-pressed:bg-(--tint) aria-pressed:font-medium aria-pressed:text-(--tint-ink)"
  if (!views.length && !any) return null
  return (
    <div role="group" aria-label="Saved views" className="flex flex-wrap items-center gap-1">
      {views.length > 0 && (
        <button type="button" aria-pressed={!any} onClick={() => onPick({})} className={pill}>
          Everyone
        </button>
      )}
      {views.map((view) => (
        <button key={view.id} type="button" aria-pressed={view === now} onClick={() => onPick(view.filter)} className={pill}>
          <span className="truncate">{view.name}</span>
        </button>
      ))}
      {now ? (
        <ParleyMenu>
          <ParleyMenuTrigger asChild>
            <ParleyIconButton label={`Menu of ${now.name}`} size="sm">
              <MoreIcon />
            </ParleyIconButton>
          </ParleyMenuTrigger>
          <ParleyMenuContent align="start">
            <ParleyMenuItem onSelect={() => setAsking("rename")}>
              <PencilIcon />
              Rename the view
            </ParleyMenuItem>
            <ParleyMenuItem onSelect={() => setAsking("delete")} className="text-danger-ink">
              <TrashIcon />
              Delete the view
            </ParleyMenuItem>
          </ParleyMenuContent>
        </ParleyMenu>
      ) : (
        any &&
        /* The answers of one topic are found again each time, so they are no view. */
        !filter.ids && (
          <ParleyButton kind="quiet" size="sm" onClick={() => setAsking("new")}>
            <BookmarkIcon />
            Save as a view
          </ParleyButton>
        )
      )}
      <ParleyFormDialog
        open={asking === "new" || asking === "rename"}
        onOpenChange={close}
        title={asking === "rename" ? "Rename the view" : "Save as a view"}
        description={asking === "rename" ? undefined : "The filter you have now, one press away for your whole team."}
        submit="Save"
        onSubmit={(form) => {
          const name = String(form.get("name")).trim()
          if (!name) return { error: "Give it a name." }
          if (views.some((view) => view.name.toLowerCase() === name.toLowerCase() && !(asking === "rename" && view.id === last?.id))) return { error: "Another view has this name." }
          return asking === "rename" ? onSave({ ...last!, name }) : onSave({ name, filter })
        }}
      >
        <ParleyField name="name" label="Name" placeholder="Came back twice" defaultValue={asking === "rename" ? last?.name : ""} maxLength={40} />
      </ParleyFormDialog>
      <ParleyConfirm open={asking === "delete"} onOpenChange={close} title={`Delete the view ${last?.name ?? ""}?`} description="The answers in it stay." action="Delete the view" onConfirm={async () => {
        const answer = await onDelete(last!.id)
        if (!answer) onPick({})
        return answer
      }} />
    </div>
  )
}

export { ParleySavedViews }

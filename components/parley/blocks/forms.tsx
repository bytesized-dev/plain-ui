"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormState } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { CopyIcon } from "@/components/icons/copy"
import { FolderIcon } from "@/components/icons/folder"
import { MoreIcon } from "@/components/icons/more"
import { PauseIcon } from "@/components/icons/pause"
import { PencilIcon } from "@/components/icons/pencil"
import { PlayIcon } from "@/components/icons/play"
import { ShareIcon } from "@/components/icons/share"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuSeparator, ParleyMenuSub, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "@/components/ui/toast"

type ParleyFormItem = {
  id: string
  name: string
  href: string
  state: FormState
  /** There are changes that people don't see yet. */
  changed?: boolean
  answers: number
  /** From 0 to 1: how many who opened it also finished. */
  finished?: number
  /** In words, such as "2 hours ago". */
  edited: string
  spaceId?: string
  /** They may only look, so it has no menu and can't be picked. */
  locked?: boolean
  /** A small picture of the form, in its own colours. */
  cover?: React.ReactNode
}

type ParleyFormActions = {
  onNavigate?: (href: string) => void
  onRename?: (id: string, name: string) => SaveAnswer
  onCopy?: (id: string) => SaveAnswer
  onShare?: (id: string) => void
  /** Closes a form to answers, or opens it again. */
  onClosed?: (id: string, closed: boolean) => SaveAnswer
  spaces?: { id: string; name: string }[]
  onMove?: (id: string, spaceId: string) => SaveAnswer
  onDelete?: (id: string) => SaveAnswer
  /** A deleted form can come back, so nothing is asked first. */
  toBin?: boolean
}

const STATES: Record<FormState, { label: string; tone: "ok" | "neutral" | "warn" }> = { live: { label: "Open", tone: "ok" }, draft: { label: "Draft", tone: "neutral" }, soon: { label: "Opens later", tone: "neutral" }, closed: { label: "Closed", tone: "warn" } }

/** Whether a form takes answers, in one word. */
function ParleyFormState({ state, changed }: { state: FormState; changed?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <ParleyTag tone={STATES[state].tone}>{STATES[state].label}</ParleyTag>
      {changed && <ParleyTag tone="brand">Not published yet</ParleyTag>}
    </span>
  )
}

/** The forms, as cards or as lines, each with a menu. Rename and delete ask first. */
function ParleyForms({ forms, view = "cards", picked = [], onPick, className, ...actions }: ParleyFormActions & { forms: ParleyFormItem[]; /** The ids that are picked, to do something with all of them. */ picked?: string[]; onPick?: (ids: string[]) => void; view?: "cards" | "lines"; className?: string }) {
  const [renaming, setRenaming] = React.useState<ParleyFormItem>()
  const [deleting, setDeleting] = React.useState<ParleyFormItem>()
  /* Kept while a dialog closes, so its words do not change on the way out. */
  const [last, setLast] = React.useState<ParleyFormItem>()
  const asked = renaming ?? deleting
  if (asked && asked !== last) setLast(asked)
  const free = forms.filter((form) => !form.locked)
  const menu = (form: ParleyFormItem) => !form.locked && <Actions form={form} {...actions} onRename={actions.onRename && (() => setRenaming(form))} onDelete={actions.onDelete && (() => (actions.toBin ? void run(() => actions.onDelete!(form.id)) : setDeleting(form)))} />
  const pick = (form: ParleyFormItem) => !form.locked && <Checkbox aria-label={`Pick ${form.name}`} checked={picked.includes(form.id)} onCheckedChange={(on) => onPick!(on === true ? [...picked, form.id] : picked.filter((id) => id !== form.id))} />
  const link = (form: ParleyFormItem) => (
    <a href={form.href} onClick={(event) => followLink(event, form.href, actions.onNavigate)} className="outline-none after:absolute after:inset-0 after:rounded-(--card-radius) focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--focus)">
      {form.name}
    </a>
  )
  const count = (form: ParleyFormItem) => (form.state === "draft" ? "No answers yet" : `${form.answers.toLocaleString("en-US")} ${form.answers === 1 ? "answer" : "answers"}`)

  return (
    <>
      {view === "cards" ? (
        <ul className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)}>
          {forms.map((form) => (
            <li key={form.id} className="group/form relative flex min-w-0 flex-col rounded-(--card-radius) border border-line bg-surface transition-colors hover:border-line-strong has-data-[state=checked]:border-brand">
              {onPick && !form.locked && <label className={cn("absolute end-3 top-3 z-10 grid size-8 cursor-pointer place-items-center rounded-[10px] bg-surface shadow-(--elev-raised) transition-opacity pointer-coarse:opacity-100", !picked.length && "opacity-0 group-hover/form:opacity-100 focus-within:opacity-100")}>{pick(form)}</label>}
              <div aria-hidden className="overflow-hidden rounded-t-[15px] border-b border-line">{form.cover}</div>
              <div className="flex flex-1 items-start gap-2 p-4 pe-2.5 pb-2">
                <h2 className="min-w-0 flex-1 text-[15px] leading-snug font-medium wrap-anywhere">{link(form)}</h2>
                <div className="relative z-10 -mt-1">{menu(form)}</div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-4 text-[13px] text-ink-2">
                <span className="tabular-nums">{count(form)}</span>
                <ParleyFormState state={form.state} changed={form.changed} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className={cn("rounded-(--card-radius) border border-line bg-surface", className)}>
          <table className="w-full border-collapse text-start">
            <thead className="text-[13px] text-ink-2 max-sm:sr-only">
              <tr className="border-b border-line [&>th]:h-10 [&>th]:px-4 [&>th]:text-start [&>th]:font-medium">
                {onPick && <th scope="col" className="w-10 pe-0! max-sm:hidden"><Checkbox aria-label="Pick all of them" checked={free.length > 0 && picked.length === free.length ? true : picked.length ? "indeterminate" : false} onCheckedChange={(on) => onPick(on === true ? free.map((form) => form.id) : [])} /></th>}
                <th scope="col">Name</th>
                <th scope="col">State</th>
                <th scope="col">Answers</th>
                <th scope="col" className="max-lg:hidden">Finished</th>
                <th scope="col" className="max-lg:hidden">Changed</th>
                <th scope="col"><span className="sr-only">Menu</span></th>
              </tr>
            </thead>
            <tbody>
              {forms.map((form) => (
                <tr key={form.id} className={cn("relative border-b border-line last:border-0 hover:bg-hover/50 max-sm:grid max-sm:gap-x-3 max-sm:px-4 max-sm:py-3 [&>td]:h-14 [&>td]:px-4 max-sm:[&>td]:h-auto max-sm:[&>td]:p-0", onPick ? "max-sm:grid-cols-[auto_1fr_auto]" : "max-sm:grid-cols-[1fr_auto]")}>
                  {onPick && <td className="pe-0! max-sm:row-span-2"><div className="relative z-10 grid">{pick(form)}</div></td>}
                  <td className="w-[40%] font-medium wrap-anywhere max-sm:w-auto">{link(form)}</td>
                  <td className="max-sm:order-3 max-sm:mt-1.5"><ParleyFormState state={form.state} changed={form.changed} /></td>
                  <td className="text-ink-2 tabular-nums max-sm:order-4 max-sm:mt-1.5 max-sm:text-end max-sm:text-[13px]"><span className="sm:hidden">{count(form)}</span><span className="max-sm:hidden">{form.answers.toLocaleString("en-US")}</span></td>
                  <td className="text-ink-2 tabular-nums max-lg:hidden">{form.finished === undefined ? "" : `${Math.round(form.finished * 100)}%`}</td>
                  <td className="text-ink-2 max-lg:hidden">{form.edited}</td>
                  <td className="max-sm:order-2 max-sm:-my-1.5 max-sm:-me-2"><div className="relative z-10 flex justify-end">{menu(form)}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {actions.onRename && (
        <ParleyFormDialog
          open={!!renaming}
          onOpenChange={(open) => !open && setRenaming(undefined)}
          title="Rename the form"
          description="Only you and your team see this name."
          submit="Rename"
          onSubmit={(form) => {
            const name = String(form.get("name")).trim()
            return name ? actions.onRename!(renaming!.id, name) : { error: "Give it a name." }
          }}
        >
          <ParleyField name="name" label="Name" defaultValue={last?.name} maxLength={80} />
        </ParleyFormDialog>
      )}
      {actions.onDelete && (
        <ParleyConfirm
          open={!!deleting}
          onOpenChange={(open) => !open && setDeleting(undefined)}
          title={`Delete ${last?.name ?? ""}?`}
          description={last?.answers ? `Its ${last.answers.toLocaleString("en-US")} answers go with it, and the link stops working. This can't be undone.` : "This can't be undone."}
          action="Delete the form"
          onConfirm={() => actions.onDelete!(deleting!.id)}
        />
      )}
    </>
  )
}

async function run(call: () => SaveAnswer) {
  const done = await attempt(call, "It did not work. Try again.")
  if (!done.ok) toast.error(done.message)
}

function Actions({ form, onRename, onCopy, onShare, onClosed, spaces = [], onMove, onDelete, toBin }: Omit<ParleyFormActions, "onRename" | "onDelete"> & { form: ParleyFormItem; onRename?: () => void; onDelete?: () => void }) {
  const others = spaces.filter((space) => space.id !== form.spaceId)
  return (
    <ParleyMenu>
      <ParleyMenuTrigger asChild>
        <ParleyIconButton label={`Menu of ${form.name}`} size="sm" className="pointer-coarse:size-10">
          <MoreIcon />
        </ParleyIconButton>
      </ParleyMenuTrigger>
      <ParleyMenuContent align="end" className="w-52">
        {onRename && (
          <ParleyMenuItem onSelect={onRename}>
            <PencilIcon />
            Rename
          </ParleyMenuItem>
        )}
        {onCopy && (
          <ParleyMenuItem onSelect={() => run(() => onCopy(form.id))}>
            <CopyIcon />
            Make a copy
          </ParleyMenuItem>
        )}
        {onShare && form.state !== "draft" && (
          <ParleyMenuItem onSelect={() => onShare(form.id)}>
            <ShareIcon />
            Share
          </ParleyMenuItem>
        )}
        {onClosed && form.state !== "draft" && (
          <ParleyMenuItem onSelect={() => run(() => onClosed(form.id, form.state !== "closed"))}>
            {form.state !== "closed" ? <PauseIcon /> : <PlayIcon />}
            {form.state !== "closed" ? "Close to answers" : "Open again"}
          </ParleyMenuItem>
        )}
        {onMove && others.length > 0 && (
          <ParleyMenuSub label="Move to" icon={<FolderIcon />}>
            {others.map((space) => (
              <ParleyMenuItem key={space.id} onSelect={() => run(() => onMove(form.id, space.id))}>
                <span className="truncate">{space.name}</span>
              </ParleyMenuItem>
            ))}
          </ParleyMenuSub>
        )}
        {onDelete && (
          <>
            <ParleyMenuSeparator />
            <ParleyMenuItem onSelect={onDelete} className="text-danger-ink">
              <TrashIcon />
              {toBin ? "Move to the bin" : "Delete"}
            </ParleyMenuItem>
          </>
        )}
      </ParleyMenuContent>
    </ParleyMenu>
  )
}

export { ParleyForms, ParleyFormState, type ParleyFormActions, type ParleyFormItem }

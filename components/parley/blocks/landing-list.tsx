"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormLandingContent } from "@/lib/form-landing"
import type { FormTheme } from "@/lib/form-model"
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right"
import { CopyIcon } from "@/components/icons/copy"
import { EyeOffIcon } from "@/components/icons/eye-off"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyLandingView } from "@/components/parley/blocks/landing-view"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuSeparator, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"

type ParleyLandingState = "draft" | "live" | "waits"
type ParleyLandingItem = {
  id: string
  name: string
  href: string
  /** The page that people see, once it is public. */
  openHref?: string
  state: ParleyLandingState
  changed?: boolean
  /** The name of its form. */
  form?: string
  theme: FormTheme
  content: FormLandingContent
  views: number
  answers: number
  /** They may only look, so it has no menu. */
  locked?: boolean
}
type ParleyLandingActions = { onRename?: (id: string, name: string) => SaveAnswer; onCopy?: (id: string) => SaveAnswer; /** Takes a public page back. */ onHide?: (id: string) => SaveAnswer; onDelete?: (id: string) => SaveAnswer }

const STATES: Record<ParleyLandingState, { label: string; tone: "ok" | "neutral" | "warn" }> = { live: { label: "Public", tone: "ok" }, waits: { label: "Form is closed", tone: "warn" }, draft: { label: "Draft", tone: "neutral" } }

const ParleyLandingTag = ({ state, changed }: { state: ParleyLandingState; changed?: boolean }) => (
  <span className="flex flex-wrap gap-1.5">
    <ParleyTag tone={STATES[state].tone}>{STATES[state].label}</ParleyTag>
    {changed && <ParleyTag>Changed</ParleyTag>}
  </span>
)

/** Open, rename, copy, take back and delete. Delete asks first. */
function ParleyLandingMenu({ page, onRename, onCopy, onHide, onDelete }: ParleyLandingActions & { page: Pick<ParleyLandingItem, "id" | "name" | "openHref"> }) {
  const [open, setOpen] = React.useState<"rename" | "delete">()
  const run = async (action: () => SaveAnswer) => {
    const done = await attempt(action, "It did not work. Try again.")
    if (!done.ok) toast.error(done.message)
  }
  const { id, name, openHref } = page
  return (
    <>
      <ParleyMenu>
        <ParleyMenuTrigger asChild>
          <ParleyIconButton label={`Menu of ${name}`}><MoreIcon /></ParleyIconButton>
        </ParleyMenuTrigger>
        <ParleyMenuContent align="end">
          {openHref && <ParleyMenuItem asChild><a href={openHref} target="_blank" rel="noreferrer"><ArrowUpRightIcon />Open it in a new tab</a></ParleyMenuItem>}
          {onRename && <ParleyMenuItem onSelect={() => setOpen("rename")}><PencilIcon />Rename</ParleyMenuItem>}
          {onCopy && <ParleyMenuItem onSelect={() => void run(() => onCopy(id))}><CopyIcon />Make a copy</ParleyMenuItem>}
          {onHide && openHref && <ParleyMenuItem onSelect={() => void run(() => onHide(id))}><EyeOffIcon />Take it back</ParleyMenuItem>}
          {onDelete && (
            <>
              <ParleyMenuSeparator />
              <ParleyMenuItem onSelect={() => setOpen("delete")} className="text-danger-ink"><TrashIcon />Delete</ParleyMenuItem>
            </>
          )}
        </ParleyMenuContent>
      </ParleyMenu>
      {onRename && (
        <ParleyFormDialog
          open={open === "rename"}
          onOpenChange={(next) => !next && setOpen(undefined)}
          title="Rename the page"
          description="Only you and your team see this name."
          submit="Rename"
          onSubmit={(form) => {
            const next = String(form.get("name")).trim()
            return next ? onRename(id, next) : { error: "Give it a name." }
          }}
        >
          <ParleyField name="name" label="Name" maxLength={80} defaultValue={name} />
        </ParleyFormDialog>
      )}
      {onDelete && <ParleyConfirm open={open === "delete"} onOpenChange={(next) => !next && setOpen(undefined)} title={`Delete ${name}?`} description="Its link stops working and its numbers are gone. The form and its answers stay." action="Delete the page" onConfirm={() => onDelete(id)} />}
    </>
  )
}

/** The pages around your forms as cards: how each looks, if it is public, and how many people came and answered. */
function ParleyLandings({ pages, onNavigate, ...actions }: ParleyLandingActions & { pages: ParleyLandingItem[]; onNavigate?: (href: string) => void }) {
  return (
    <ul aria-label="Pages" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {pages.map((page) => (
        <li key={page.id} className="relative flex min-w-0 flex-col rounded-(--card-radius) border border-line bg-surface transition-colors hover:border-line-strong">
          {/* The page itself, drawn small. */}
          <div aria-hidden inert className="h-44 overflow-hidden rounded-t-[15px] border-b border-line" style={{ background: page.theme.page }}>
            <div className="w-[300%] origin-top-left scale-[.3334]"><ParleyLandingView main={false} content={{ sections: page.content.sections.filter((one) => one.kind !== "form").slice(0, 2) }} theme={page.theme} form={null} /></div>
          </div>
          <div className="flex flex-1 items-start gap-2 bg-surface p-4 pe-2.5 pb-2">
            <div className="min-w-0 flex-1 leading-snug">
              <h2 className="text-[15px] font-medium wrap-anywhere">
                <a href={page.href} onClick={(event) => followLink(event, page.href, onNavigate)} className="outline-none after:absolute after:inset-0 after:rounded-(--card-radius) focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--focus)">{page.name}</a>
              </h2>
              <p className="mt-0.5 truncate text-[13px] text-ink-2">{page.form ?? "Its form is gone"}</p>
            </div>
            {!page.locked && <div className="relative z-10 -mt-1"><ParleyLandingMenu page={page} {...actions} /></div>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-[15px] bg-surface px-4 pb-4 text-[13px] text-ink-2">
            <span className="tabular-nums">{page.views.toLocaleString("en-US")} {page.views === 1 ? "visit" : "visits"}, {page.answers.toLocaleString("en-US")} {page.answers === 1 ? "answer" : "answers"}</span>
            <ParleyLandingTag state={page.state} changed={page.changed} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export { ParleyLandingMenu, ParleyLandings, ParleyLandingTag, type ParleyLandingActions, type ParleyLandingItem, type ParleyLandingState }

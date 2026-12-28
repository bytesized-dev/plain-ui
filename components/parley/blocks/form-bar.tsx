"use client"

import * as React from "react"

import { attempt, followLink, held, type SaveAnswer } from "@/lib/block-utils"
import type { FormIssue, FormState } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { EyeIcon } from "@/components/icons/eye"
import { MoreIcon } from "@/components/icons/more"
import { RedoIcon } from "@/components/icons/redo"
import { UndoIcon } from "@/components/icons/undo"
import { parleyLook } from "@/components/parley/look"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { toast } from "@/components/ui/toast"

type ParleyFormTab = { id: string; label: string; href: string; /** Beside the name, such as how many answers there are. */ count?: number }
/** A page that is needed now and then, such as the versions. */
type ParleyFormTool = { id: string; label: string; href: string; icon?: React.ReactNode }

/**
 * Over a form while you work on it: its name, its pages, how the last change is
 * doing, and the button that puts it in front of people. When something has to
 * be put right first, that button lists it.
 */
function ParleyFormBar({
  name,
  onRename,
  state,
  changed = false,
  saving = "saved",
  tabs,
  tab,
  tools = [],
  backHref,
  previewHref,
  onNavigate,
  onUndo,
  onRedo,
  issues = [],
  onIssue,
  onPublish,
  className,
}: {
  name: string
  /** Leave it out for someone who may only look, and `onPublish` too. */
  onRename?: (name: string) => SaveAnswer
  state: FormState
  /** What people see is older than what is here. */
  changed?: boolean
  saving?: "saved" | "saving" | "failed"
  tabs: ParleyFormTab[]
  /** The page that is open, from `tabs` or `tools`. */
  tab: string
  /** In a menu, so the bar stays short. */
  tools?: ParleyFormTool[]
  backHref: string
  previewHref: string
  onNavigate?: (href: string) => void
  /** Leave them out where nothing can be undone. They are off without a function that is there. */
  onUndo?: (() => void) | null
  onRedo?: (() => void) | null
  issues?: FormIssue[]
  onIssue?: (id: string) => void
  onPublish?: () => SaveAnswer
  className?: string
}) {
  const [typed, setTyped] = React.useState<string>()
  const [pending, setPending] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const field = React.useRef<HTMLInputElement>(null)
  const pages = React.useRef<HTMLElement>(null)
  /* On a phone the pages scroll sideways, so the one that is open is brought into view. */
  React.useEffect(() => {
    const here = pages.current?.querySelector<HTMLElement>("[aria-current=page]")
    if (here) pages.current!.scrollLeft = here.offsetLeft - (pages.current!.clientWidth - here.offsetWidth) / 2
  }, [tab])
  const isNew = state === "draft"
  const nothing = !isNew && !changed

  async function rename() {
    const next = typed?.trim()
    setTyped(undefined)
    if (!next || next === name) return
    const done = await attempt(() => onRename!(next), "The name was not saved. Try again.")
    if (!done.ok) toast.error(done.message)
  }
  async function publish() {
    if (pending || nothing) return
    setPending(true)
    const done = await attempt(onPublish!, "It was not published. Try again.")
    setPending(false)
    if (!done.ok) toast.error(done.message)
  }
  const publishButton = (more?: React.ComponentProps<typeof ParleyButton>) => (
    <ParleyButton pending={pending} {...more}>
      {isNew ? "Publish" : nothing ? "Published" : "Publish changes"}
    </ParleyButton>
  )

  return (
    <header className={cn("grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-line bg-page px-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-4", className)}>
      <div className="flex min-w-0 items-center gap-1.5 py-2.5">
        <a href={backHref} aria-label="Back to your forms" onClick={(event) => followLink(event, backHref, onNavigate)} className="grid size-(--control) shrink-0 place-items-center rounded-[10px] text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-[18px]">
          <ArrowLeftIcon />
        </a>
        <div className="min-w-0">
          <h1 className="sr-only">{name}</h1>
          <input
            ref={field}
            aria-label="Name of the form"
            value={typed ?? name}
            maxLength={80}
            readOnly={!onRename}
            onChange={(event) => setTyped(event.target.value)}
            onBlur={rename}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur()
              if (event.key === "Escape") {
                setTyped(undefined)
                requestAnimationFrame(() => field.current?.blur())
              }
            }}
            className="field-sizing-content h-7 w-40 max-w-full min-w-16 truncate rounded-[7px] bg-transparent px-1.5 text-[16px] font-medium outline-none hover:bg-hover focus-ring supports-[field-sizing:content]:w-auto md:text-[15px]"
          />
          <p role="status" className={cn("px-1.5 text-[12.5px] leading-tight text-ink-2", saving === "failed" && "text-danger-ink")}>
            {!onPublish ? "You can look at this form" : saving === "failed" ? "Not saved. It tries again with your next change." : saving === "saving" ? "Saving" : isNew ? "Draft, saved" : changed ? "Saved, not published yet" : state === "closed" ? "Closed to answers" : state === "soon" ? "Published, opens later" : "Saved and published"}
          </p>
        </div>
      </div>
      <nav ref={pages} aria-label="Pages of the form" className="relative order-3 col-span-2 -mx-3 overflow-x-auto px-3 [scrollbar-width:none] lg:order-none lg:col-span-1 lg:mx-0 lg:self-stretch lg:px-0">
        <ul className="flex h-full min-w-max gap-1">
          {tabs.map((one) => (
            <li key={one.id} className="flex">
              <a
                href={one.href}
                aria-current={one.id === tab ? "page" : undefined}
                onClick={(event) => followLink(event, one.href, onNavigate)}
                className="flex min-h-11 items-center gap-1.5 rounded-[8px] border-b-2 border-transparent px-3 font-medium text-ink-2 hover:text-ink focus-ring-inset aria-[current=page]:rounded-b-none aria-[current=page]:border-brand aria-[current=page]:text-ink"
              >
                {one.label}
                {one.count !== undefined && <ParleyTag tone={one.id === tab ? "brand" : "neutral"} className="tabular-nums">{one.count.toLocaleString("en-US")}</ParleyTag>}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center justify-end gap-1 py-2.5">
        {onUndo !== undefined && (
          <ParleyIconButton label="Undo" shortcut="⌘Z" {...held(!onUndo)} onClick={() => onUndo?.()} className="max-sm:hidden">
            <UndoIcon />
          </ParleyIconButton>
        )}
        {onRedo !== undefined && (
          <ParleyIconButton label="Redo" shortcut="⇧⌘Z" {...held(!onRedo)} onClick={() => onRedo?.()} className="max-sm:hidden">
            <RedoIcon />
          </ParleyIconButton>
        )}
        {tools.length > 0 && (
          <ParleyMenu>
            <ParleyMenuTrigger asChild>
              <ParleyIconButton label="More for this form" className={cn(tools.some((one) => one.id === tab) && "bg-(--tint) text-(--tint-ink)")}>
                <MoreIcon />
              </ParleyIconButton>
            </ParleyMenuTrigger>
            <ParleyMenuContent align="end">
              {tools.map((one) => (
                <ParleyMenuItem key={one.id} asChild>
                  <a href={one.href} aria-current={one.id === tab ? "page" : undefined} onClick={(event) => followLink(event, one.href, onNavigate)}>
                    {one.icon}
                    {one.label}
                  </a>
                </ParleyMenuItem>
              ))}
            </ParleyMenuContent>
          </ParleyMenu>
        )}
        <a href={previewHref} onClick={(event) => followLink(event, previewHref, onNavigate)} className="flex h-(--control) items-center gap-2 rounded-[11px] px-3 font-medium text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-4">
          <EyeIcon />
          <span className="max-sm:sr-only">Preview</span>
        </a>
        {!onPublish ? null : issues.length > 0 ? (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>{publishButton()}</PopoverTrigger>
            <PopoverContent align="end" className={cn(parleyLook, "w-80 rounded-[14px] p-2")}>
              <p className="px-2.5 pt-1.5 pb-2 font-medium">{issues.length === 1 ? "One thing to put right first" : `${issues.length} things to put right first`}</p>
              <ul className="max-h-72 overflow-y-auto">
                {issues.map((issue, n) => (
                  <li key={n}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        onIssue?.(issue.id)
                      }}
                      className="w-full cursor-pointer rounded-[10px] px-2.5 py-2 text-start leading-snug text-ink-2 hover:bg-hover hover:text-ink focus-ring-inset"
                    >
                      {issue.text}
                    </button>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        ) : (
          publishButton({ onClick: publish, ...(nothing && { "aria-disabled": true }) })
        )}
      </div>
    </header>
  )
}

export { ParleyFormBar, type ParleyFormTab, type ParleyFormTool }

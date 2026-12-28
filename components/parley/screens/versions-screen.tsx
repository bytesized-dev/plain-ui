"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import type { SaveAnswer } from "@/lib/block-utils"
import type { FormContent } from "@/lib/form-model"
import { changesIn, type FormVersion } from "@/lib/form-review"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { PencilIcon } from "@/components/icons/pencil"
import { RotateCcwIcon } from "@/components/icons/rotate-ccw"
import { ParleyChanges } from "@/components/parley/blocks/changes"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { DRAFT, ParleyVersions } from "@/components/parley/blocks/versions"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleySegment } from "@/components/parley/ui/segment"

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })

/** Every version of a form that went out: what changed in each, how it looked, and a way back to it. */
function ParleyVersionsScreen({ versions, draft, live, onRestore, onNote, className }: { versions: FormVersion[]; draft: FormContent; /** What people see. */ live?: FormContent; /** Puts this version in place of what is being worked on. People see it after the next publish. */ onRestore: (version: FormVersion) => SaveAnswer; onNote: (id: string, note: string) => SaveAnswer; className?: string }) {
  const changed = !!live && changesIn(live, draft).length > 0
  const [picked, setPicked] = React.useState<string>()
  const [view, setView] = React.useState<"changes" | "form">("changes")
  const [open, setOpen] = React.useState<"back" | "name">()
  /* On a phone the list and the version take turns. */
  const [reading, setReading] = React.useState(false)
  const title = React.useRef<HTMLHeadingElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const root = React.useRef<HTMLDivElement>(null)
  useKeepFocus(root)
  const dialog = (name: typeof open) => ({ open: open === name, onOpenChange: (next: boolean) => !next && setOpen(undefined) })

  if (!versions.length)
    return (
      <div className={cn("grid flex-1 place-items-center p-6", className)}>
        <ParleyEmpty title="No versions yet" className="w-full max-w-[560px]">Each time you publish, the form is kept here the way it was.</ParleyEmpty>
      </div>
    )
  const selected = picked === DRAFT && changed ? DRAFT : versions.some((one) => one.id === picked) ? picked! : changed ? DRAFT : versions[0].id
  const at = versions.findIndex((one) => one.id === selected)
  const version = versions[at]
  const content = version?.content ?? draft
  const before = version ? versions[at + 1]?.content : live

  return (
    <div ref={root} className={cn("grid min-h-0 flex-1 lg:grid-cols-[300px_minmax(0,1fr)]", className)}>
      <div ref={list} className={cn("min-h-0 overflow-y-auto p-3 lg:border-e lg:border-line", reading && "max-lg:hidden")}>
        <h2 className="px-3 py-2 text-[13px] font-medium text-ink-2">Versions</h2>
        <ParleyVersions
          versions={versions}
          changed={changed}
          live={!!live}
          selected={selected}
          onSelect={(id) => {
            setPicked(id)
            setReading(true)
            requestAnimationFrame(() => title.current?.offsetParent && window.matchMedia("(max-width: 1023px)").matches && title.current.focus())
          }}
        />
      </div>
      <div className={cn("flex min-h-0 min-w-0 flex-col", !reading && "max-lg:hidden")}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-line px-4 py-3 lg:px-6">
          <ParleyButton
            kind="quiet"
            size="sm"
            className="-ms-2 lg:hidden"
            onClick={() => {
              setReading(false)
              requestAnimationFrame(() => list.current?.querySelector<HTMLElement>("[aria-current=true]")?.focus())
            }}
          >
            <ArrowLeftIcon />
            All versions
          </ParleyButton>
          <div className="min-w-0 flex-1 basis-56 leading-snug">
            <h2 ref={title} tabIndex={-1} className="truncate text-[17px] font-medium outline-none">{version ? version.note || day.format(new Date(version.at)) : "Not published yet"}</h2>
            <p className="text-[13px] text-ink-2">{version ? `Published by ${version.by}` : "People see this after you publish."}</p>
          </div>
          <ParleySegment label="Look at" options={[{ value: "changes", label: "What changed" }, { value: "form", label: "The form" }]} value={view} onValueChange={setView} />
          {version && (
            <div className="flex gap-2">
              <ParleyButton kind="outline" onClick={() => setOpen("name")}>
                <PencilIcon />
                Name it
              </ParleyButton>
              {(at > 0 || changed) && (
                <ParleyButton onClick={() => setOpen("back")}>
                  <RotateCcwIcon />
                  Bring it back
                </ParleyButton>
              )}
            </div>
          )}
        </div>
        {view === "form" ? (
          <div className="min-h-0 flex-1 bg-canvas p-3 lg:p-6">
            <div className="mx-auto h-full max-w-[880px] overflow-hidden rounded-(--card-radius) border border-line">
              <ParleyPlayer trial key={selected} content={content} />
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto grid w-full max-w-[820px] grid-cols-[minmax(0,1fr)] gap-4 px-4 pt-6 pb-14 lg:px-8">
              {before ? <ParleyChanges changes={changesIn(before, content)} /> : <p className="text-ink-2">The first one. It had {content.questions.length} questions.</p>}
            </div>
          </div>
        )}
      </div>
      <ParleyFormDialog {...dialog("back")} title="Bring this version back?" description="It takes the place of what you are working on. People see it only after you publish, and Undo takes it back." submit="Bring it back" onSubmit={() => version && onRestore(version)} />
      <ParleyFormDialog {...dialog("name")} title="Name this version" description="So you find it again, such as “Before the new prices”." submit="Save" onSubmit={(form) => version && onNote(version.id, String(form.get("note")).trim())}>
        <ParleyField name="note" label="Name" maxLength={80} hint="Leave it empty to go by the date." defaultValue={version?.note} />
      </ParleyFormDialog>
    </div>
  )
}

export { ParleyVersionsScreen }

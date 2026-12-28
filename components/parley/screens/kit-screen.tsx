"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { followLink } from "@/lib/block-utils"
import { themeOfKit, type FormKit } from "@/lib/form-kit"
import type { FormReadyMail } from "@/lib/form-mail"
import { hardToRead, type FormContent, type FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyKitColours } from "@/components/parley/blocks/kit-colours"
import { ParleyKitForms, type ParleyKitForm } from "@/components/parley/blocks/kit-forms"
import { ParleyKitMenu, type ParleyKitActions } from "@/components/parley/blocks/kit-list"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleyFieldGroup, ParleyThemeFields } from "@/components/parley/blocks/theme-fields"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyTag } from "@/components/parley/ui/tag"
import { ParleyViews } from "@/components/parley/ui/views"

type ParleyKitView = "look" | "forms"

/** One brand kit: its logo, colours and type beside a form and an email that wear it, and the forms that use it. */
function ParleyKitScreen({ kit, first, view, onView, saving = "saved", examples, mailFor, forms, onChange, onUse, onUpload, backHref, onNavigate, ...actions }: ParleyKitActions & {
  kit: FormKit
  /** New forms start with it. */
  first?: boolean
  view: ParleyKitView
  onView: (view: ParleyKitView) => void
  saving?: "saved" | "saving" | "failed"
  /** Forms to look at the kit on. */
  examples: { id: string; name: string; content: FormContent }[]
  /** The email that goes out after an answer to this form. Without it there is only the form to look at. */
  mailFor?: (id: string, theme: FormTheme) => FormReadyMail | null
  forms: ParleyKitForm[]
  /** `key` is the same while someone goes on with one thing. */
  onChange: (change: Partial<Pick<FormKit, "name" | "theme" | "colours">>, key?: string) => void
  onUse: React.ComponentProps<typeof ParleyKitForms>["onUse"]
  onUpload?: React.ComponentProps<typeof ParleyThemeFields>["onUpload"]
  backHref: string
  onNavigate?: (href: string) => void
}) {
  const [show, setShow] = React.useState<"laptop" | "phone" | "email">("laptop")
  const [on, setOn] = React.useState(examples[0]?.id)
  const [name, setName] = React.useState(kit.name)
  const root = React.useRef<HTMLElement>(null)
  useKeepFocus(root)
  const theme = themeOfKit(kit)
  const example = examples.find((one) => one.id === on) ?? examples[0]
  const mail = show === "email" && example ? mailFor?.(example.id, theme) : null
  const wrong = hardToRead(kit.theme)
  const used = forms.filter((one) => one.state !== "other").length

  return (
    <main ref={root} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-2.5 lg:px-5">
        <ParleyIconButton label="All brand kits" asChild>
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon /></a>
        </ParleyIconButton>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate text-[16px] font-medium">{kit.name}</h1>
          <p role="status" className={cn("text-[12.5px] text-ink-2", saving === "failed" && "text-danger-ink")}>{saving === "failed" ? "Not saved. It tries again with your next change." : saving === "saving" ? "Saving" : "Saved"}</p>
        </div>
        {first && <ParleyTag tone="brand">For new forms</ParleyTag>}
        <ParleyKitMenu kit={kit} first={first} {...actions} />
      </header>
      <ParleyViews options={[{ value: "look", label: "Look" }, { value: "forms", label: used ? `Forms (${used})` : "Forms" }]} value={view} onValueChange={onView} />
      {view === "forms" ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[820px] px-4 pt-6 pb-14 md:px-8">
            <ParleyKitForms kit={kit.name} forms={forms} onUse={onUse} onNavigate={onNavigate} />
          </div>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-rows-[minmax(300px,46dvh)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_336px] lg:grid-rows-1">
          <div className="flex min-h-0 flex-col gap-3 bg-canvas p-3 sm:p-5 lg:p-6">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <ParleySegment label="Look at" options={[{ value: "laptop", label: "Laptop" }, { value: "phone", label: "Phone" }, ...(mailFor ? [{ value: "email" as const, label: "Email" }] : [])]} value={show} onValueChange={setShow} />
              {examples.length > 1 && <ParleySelect label="Look at it on" className="w-44 max-sm:hidden" options={examples.map((one) => ({ value: one.id, label: one.name }))} value={example?.id ?? ""} onValueChange={setOn} />}
            </div>
            {show === "email" ? (
              <div className="min-h-0 flex-1 overflow-y-auto">{mail && <ParleyMailPreview mail={mail} title="The email" to="Whoever answers" className="mx-auto max-w-[640px]" />}</div>
            ) : (
              example && (
                <section aria-label="A form with this look" className={cn("mx-auto min-h-0 w-full flex-1 overflow-hidden rounded-(--card-radius) border border-line bg-page", show === "phone" ? "max-w-[390px]" : "max-w-[1040px]")}>
                  <ParleyPlayer trial key={example.id} content={{ ...example.content, theme }} />
                </section>
              )
            )}
          </div>
          <aside aria-label="Brand kit" className="min-h-0 overflow-y-auto border-line p-4 max-lg:border-t max-lg:pb-10 lg:border-s">
            <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5">
              {wrong.length > 0 && <ParleyNotice tone="warn" title="Hard to read">{wrong.join(" ")}</ParleyNotice>}
              <ParleyField
                label="Name"
                value={name}
                maxLength={40}
                error={!name.trim() && "Give it a name."}
                onChange={({ target }) => {
                  setName(target.value)
                  if (target.value.trim()) onChange({ name: target.value.trim() }, "name")
                }}
                onBlur={() => !name.trim() && setName(kit.name)}
              />
              <ParleyFieldGroup title="Colours of your brand">
                <ParleyKitColours colours={kit.colours} onChange={(colours) => onChange({ colours })} />
              </ParleyFieldGroup>
              <ParleyThemeFields theme={kit.theme} swatches={kit.colours} name={kit.name} onUpload={onUpload} onEdit={(change, key) => onChange({ theme: { ...kit.theme, ...change } }, key)} />
            </div>
          </aside>
        </div>
      )}
    </main>
  )
}

export { ParleyKitScreen, type ParleyKitView }

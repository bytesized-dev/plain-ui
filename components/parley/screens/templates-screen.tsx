"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormContent } from "@/lib/form-model"
import { later } from "@/lib/later"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyTemplates, type ParleyTemplateItem } from "@/components/parley/blocks/templates"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyDialog } from "@/components/parley/ui/dialog"
import { FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

/* Only for the one they open, so the list is there at once. */
const ParleyPlayer = later(() => import("@/components/parley/blocks/player").then((loaded) => loaded.ParleyPlayer), () => <Spinner className="m-auto mt-20 size-5" label="Loading the form" />)

/** The templates. One opens as a form that works, and becomes your own with a press. */
function ParleyTemplatesScreen({ templates, groups, start = "", onClose, onUse }: { /** The template that is open at first. */ start?: string; /** It was closed. */ onClose?: () => void; templates: (ParleyTemplateItem & { content: FormContent })[]; groups: string[]; onUse: (id: string) => SaveAnswer }) {
  const [open, setOpen] = React.useState(start)
  /* Kept while the dialog closes. */
  const [last, setLast] = React.useState("")
  if (open && open !== last) setLast(open)
  const [seen, setSeen] = React.useState(start)
  if (start !== seen) {
    setSeen(start)
    if (start) setOpen(start)
  }
  const close = () => {
    setOpen("")
    onClose?.()
  }
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const shown = templates.find((one) => one.id === last)

  async function use() {
    setPending(true)
    setError("")
    const done = await attempt(() => onUse(last), "The form was not made. Try again.")
    setPending(false)
    if (!done.ok) setError(done.message)
    /* The page can stay behind the next one, and its dialog with it. */
    else setOpen("")
  }

  return (
    <ParleyPage wide title="Templates" description="Try one, then make it your own. Every word can be changed.">
      <ParleyTemplates
        templates={templates}
        groups={groups}
        onPick={(id) => {
          setError("")
          setOpen(id)
        }}
      />
      <ParleyDialog
        open={!!open}
        onOpenChange={(next) => !next && !pending && close()}
        title={shown?.name ?? ""}
        description={shown?.about}
        className="max-w-[860px]"
        footer={
          <>
            <ParleyButton kind="outline" onClick={close}>Look further</ParleyButton>
            <ParleyButton pending={pending} onClick={use}>Use this template</ParleyButton>
          </>
        }
      >
        {shown && (
          <section aria-label="Try it" className="h-[min(460px,56dvh)] overflow-hidden rounded-[14px] border border-line">
            <ParleyPlayer trial key={shown.id} content={shown.content} />
          </section>
        )}
        <FieldError className="mt-3">{error}</FieldError>
      </ParleyDialog>
    </ParleyPage>
  )
}

export { ParleyTemplatesScreen }

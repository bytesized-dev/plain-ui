"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { XIcon } from "@/components/icons/x"
import { parleyLook } from "@/components/parley/look"
import { ParleyButton } from "@/components/parley/ui/button"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"

/** The title of a dialog, with what closes it. */
function ParleyDialogHead({ title, description, closeLabel = "Close", stays = false }: { title: string; description?: React.ReactNode; closeLabel?: string; /** No button to close it. */ stays?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="grid gap-1">
        <DialogTitle className="text-[17px] font-semibold">{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
      </div>
      {!stays && (
        <DialogClose className="-me-2 -mt-1.5 grid size-9 shrink-0 place-items-center rounded-[10px] text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-4">
          <XIcon />
          <span className="sr-only">{closeLabel}</span>
        </DialogClose>
      )}
    </div>
  )
}

/** A dialog with its title at the top and its buttons in `footer`. */
function ParleyDialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  closeLabel = "Close",
  stays = false,
  className,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  footer?: React.ReactNode
  closeLabel?: string
  /** Only the footer closes it, for what is shown once. Escape and a press beside it do nothing. */
  stays?: boolean
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next || !stays) && onOpenChange(next)}>
      <DialogContent showCloseButton={false} className={cn(parleyLook, "gap-4", className)} {...(!description && { "aria-describedby": undefined })}>
        <ParleyDialogHead title={title} description={description} closeLabel={closeLabel} stays={stays} />
        {children && <DialogBody>{children}</DialogBody>}
        {footer && <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </DialogContent>
    </Dialog>
  )
}

/** Asks before something that can't be undone. It stays open, and says why, when the action did not work. */
function ParleyConfirm({
  open,
  onOpenChange,
  title,
  description,
  action,
  cancelLabel = "Cancel",
  onConfirm,
  focusAfter,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  /** The words on the red button. Name what it does, such as "Delete the form". */
  action: string
  cancelLabel?: string
  onConfirm: () => SaveAnswer
  /** Where the keyboard goes on once it worked, for when the part that opened this is gone by then. */
  focusAfter?: React.RefObject<HTMLElement | null>
}) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const worked = React.useRef(false)

  async function confirm() {
    if (pending) return
    setPending(true)
    setError("")
    const done = await attempt(onConfirm, "It did not work. Try again.")
    worked.current = done.ok
    setPending(false)
    if (done.ok) onOpenChange(false)
    else setError(done.message)
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError("")
        onOpenChange(next)
      }}
    >
      <AlertDialogContent
        className={cn(parleyLook, "gap-4")}
        onCloseAutoFocus={(event) => {
          if (worked.current && focusAfter?.current) {
            event.preventDefault()
            focusAfter.current.focus()
          }
          worked.current = false
        }}
      >
        <div className="grid gap-1.5">
          <AlertDialogTitle className="text-[17px] font-semibold">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </div>
        <FieldError>{error}</FieldError>
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <AlertDialogCancel className="h-(--control) rounded-[11px] border-line-strong shadow-none">{cancelLabel}</AlertDialogCancel>
          <ParleyButton type="button" kind="danger" pending={pending} onClick={confirm}>
            {action}
          </ParleyButton>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/*
 * A dialog with a form in it. The fields keep themselves: give each a `name`, and
 * read them from the FormData that `onSubmit` gets. It closes when that worked,
 * and stays open with the reason when it answered `{ error: "Say why" }`.
 */
function ParleyFormDialog({
  open,
  onOpenChange,
  title,
  description,
  submit,
  cancelLabel = "Cancel",
  onSubmit,
  className,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  /** The words on the main button. */
  submit: string
  cancelLabel?: string
  onSubmit: (form: FormData) => SaveAnswer
  className?: string
  children?: React.ReactNode
}) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    /* A form in a dialog over another form is inside it for React, but not on the page. */
    event.stopPropagation()
    if (pending) return
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError("")
    const done = await attempt(() => onSubmit(form), "It was not saved. Try again.")
    setPending(false)
    if (done.ok) onOpenChange(false)
    else setError(done.message)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setError("")
        onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(parleyLook, className)}
        onOpenAutoFocus={(event) => {
          /* To the first field, not to the button that closes it. */
          const field = (event.currentTarget as HTMLElement).querySelector<HTMLElement>("input:not([type=hidden]), textarea")
          if (!field) return
          event.preventDefault()
          field.focus()
        }}
        {...(!description && { "aria-describedby": undefined })}
      >
        <form noValidate onSubmit={send} className="flex min-h-0 flex-col gap-5">
          <ParleyDialogHead title={title} description={description} />
          {children && <DialogBody className="grid gap-4">{children}</DialogBody>}
          <FieldError>{error}</FieldError>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ParleyButton type="button" kind="outline" onClick={() => !pending && onOpenChange(false)}>
              {cancelLabel}
            </ParleyButton>
            <ParleyButton type="submit" pending={pending}>{submit}</ParleyButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export { ParleyConfirm, ParleyDialog, ParleyFormDialog }

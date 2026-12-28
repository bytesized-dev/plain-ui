"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { FormComment } from "@/lib/form-review"
import { cn } from "@/lib/utils"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { MoreIcon } from "@/components/icons/more"
import { RotateCcwIcon } from "@/components/icons/rotate-ccw"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleySegment } from "@/components/parley/ui/segment"
import { toast } from "@/components/ui/toast"

const MOST = 1000
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

/** Only when what had the focus is gone. Someone who writes somewhere else by now stays there. */
const refocus = (to: HTMLElement | null) => document.activeElement === document.body && to?.focus()

/** Notes of the team on the part of a form that is open, or on all of it. Each one can be answered, and is put away when it is done. */
function ParleyComments({ comments, about, you, nameOf, onSelect, onSay, onReply, onDone, onDelete, className }: {
  comments: FormComment[]
  /** The part that is open: "welcome", or the id of a question or an ending. */
  about: string
  /** Your own id. Only what you wrote can be deleted. */
  you: string
  /** The name of a part. Answers nothing for one that is gone. */
  nameOf: (about: string) => string | undefined
  onSelect: (about: string) => void
  onSay: (about: string, text: string) => SaveAnswer
  onReply: (id: string, text: string) => SaveAnswer
  onDone: (id: string, done: boolean) => SaveAnswer
  onDelete: (id: string) => SaveAnswer
  className?: string
}) {
  const [show, setShow] = React.useState<"here" | "all" | "done">("here")
  /* What is written and not sent, by part, so it is still there after a look at another one. */
  const [unsent, setUnsent] = React.useState<Record<string, string>>({})
  const list = React.useRef<HTMLDivElement>(null)
  const shown = comments.filter((one) => (show === "done" ? one.done : !one.done && (show === "all" || one.about === about)))
  async function act(work: () => SaveAnswer, wrong: string) {
    const done = await attempt(work, wrong)
    /* The note leaves this list, and its button with it. */
    if (!done.ok) return void toast.error(done.message)
    requestAnimationFrame(() => refocus(list.current))
  }
  return (
    <div data-own-undo className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-4", className)}>
      <ParleySegment label="Which comments" className="w-full" options={[{ value: "here", label: "Here" }, { value: "all", label: "All" }, { value: "done", label: "Done" }]} value={show} onValueChange={setShow} />
      {show === "here" && <Write key={about} text={unsent[about] ?? ""} onText={(text) => setUnsent((now) => ({ ...now, [about]: text }))} label="Say something about this part" send="Comment" onSend={(text) => onSay(about, text)} />}
      <div ref={list} tabIndex={-1} className="grid grid-cols-[minmax(0,1fr)] gap-3 outline-none">
        {shown.length === 0 && <p className="text-ink-2">{show === "done" ? "Nothing is done yet." : show === "all" ? "No open comments." : "Nobody said anything here."}</p>}
        {shown.map((one) => (
          <article key={one.id} aria-label={`Comment by ${one.by.name}`} className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-[14px] border border-line bg-surface p-3.5">
            {show !== "here" && (
              <button type="button" disabled={!nameOf(one.about)} onClick={() => onSelect(one.about)} className="-m-1 w-fit max-w-full cursor-pointer truncate rounded-[6px] p-1 text-start text-[13px] text-(--tint-ink) underline-offset-4 enabled:hover:underline focus-ring disabled:cursor-default disabled:text-ink-2">
                {nameOf(one.about) ?? "A part that is gone"}
              </button>
            )}
            <Said one={one}>
              <ParleyIconButton label={one.done ? "Open it again" : "Mark as done"} size="sm" onClick={() => void act(() => onDone(one.id, !one.done), "It was not saved. Try again.")}>
                {one.done ? <RotateCcwIcon /> : <CircleCheckIcon />}
              </ParleyIconButton>
              {one.by.id === you && (
                <ParleyMenu>
                  <ParleyMenuTrigger asChild>
                    <ParleyIconButton label="More" size="sm"><MoreIcon /></ParleyIconButton>
                  </ParleyMenuTrigger>
                  <ParleyMenuContent align="end">
                    <ParleyMenuItem className="text-danger-ink" onSelect={() => void act(() => onDelete(one.id), "It was not deleted. Try again.")}>
                      <TrashIcon />
                      Delete the comment
                    </ParleyMenuItem>
                  </ParleyMenuContent>
                </ParleyMenu>
              )}
            </Said>
            {one.replies.map((reply) => (
              <div key={reply.id} className="border-t border-line pt-3">
                <Said one={reply} />
              </div>
            ))}
            {!one.done && <Reply name={one.by.name} onSend={(text) => onReply(one.id, text)} />}
          </article>
        ))}
      </div>
    </div>
  )
}

function Said({ one, children }: { one: Pick<FormComment, "by" | "at" | "text">; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <div className="flex items-center gap-2">
        <ParleyAvatar name={one.by.name} size="sm" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13.5px] font-medium">{one.by.name}</p>
          <time dateTime={one.at} className="text-[12.5px] text-ink-2">{day.format(new Date(one.at))}</time>
        </div>
        {children}
      </div>
      <p className="text-[14px] leading-relaxed wrap-anywhere whitespace-pre-line">{one.text}</p>
    </div>
  )
}

function Reply({ name, onSend }: { name: string; onSend: (text: string) => SaveAnswer }) {
  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState("")
  const button = React.useRef<HTMLButtonElement>(null)
  /* The field goes away, and its focus with it. */
  const back = React.useRef(false)
  React.useEffect(() => {
    if (open || !back.current) return
    back.current = false
    refocus(button.current)
  }, [open])
  if (!open) return <ParleyButton ref={button} kind="quiet" size="sm" className="-ms-1 w-fit" onClick={() => setOpen(true)}>Reply</ParleyButton>
  return (
    <Write
      focus
      text={text}
      onText={setText}
      label={`Reply to ${name}`}
      send="Reply"
      onSend={onSend}
      onDone={() => {
        back.current = true
        setOpen(false)
      }}
    />
  )
}

function Write({ text, onText, label, send, focus = false, onSend, onDone }: { text: string; onText: (text: string) => void; label: string; send: string; focus?: boolean; onSend: (text: string) => SaveAnswer; onDone?: () => void }) {
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const here = React.useRef(true)
  React.useEffect(() => {
    here.current = true
    return () => void (here.current = false)
  }, [])
  React.useEffect(() => {
    if (focus) field.current?.focus()
  }, [focus])
  async function go(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    if (!text.trim()) {
      field.current?.focus()
      return setError("Write something first.")
    }
    setPending(true)
    setError("")
    const done = await attempt(() => onSend(text.trim()), "It was not sent. Try again.")
    setPending(false)
    if (!done.ok) {
      if (!here.current) toast.error(done.message)
      return setError(done.message)
    }
    onText("")
    onDone?.()
  }
  return (
    <form noValidate onSubmit={go} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <ParleyTextArea
        ref={field}
        label={label}
        maxLength={MOST}
        error={error}
        value={text}
        onChange={(event) => onText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void go(event)
          if (event.key === "Escape" && !text) onDone?.()
        }}
      />
      <div className="flex gap-2">
        <ParleyButton type="submit" size="sm" pending={pending}>{send}</ParleyButton>
        {onDone && <ParleyButton kind="quiet" size="sm" onClick={onDone}>Cancel</ParleyButton>}
      </div>
    </form>
  )
}

export { ParleyComments }

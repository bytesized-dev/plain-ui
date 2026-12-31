"use client"

import * as React from "react"

import { nameIn, sayPlace, type FormContent } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { CircleAlertIcon } from "@/components/icons/circle-alert"
import { FlagIcon } from "@/components/icons/flag"
import { GripVerticalIcon } from "@/components/icons/grip-vertical"
import { HandIcon } from "@/components/icons/hand"
import { MessageTextIcon } from "@/components/icons/message-text"
import { PlusIcon } from "@/components/icons/plus"
import { SplitIcon } from "@/components/icons/split"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { kindInfo, ParleyKind } from "@/components/parley/ui/kind"

const row = "group/row relative flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[11px] px-2 py-1.5 text-start hover:bg-hover focus-ring-inset aria-[current=true]:bg-(--tint) md:min-h-10"

/**
 * Every part of a form in order: the welcome, the questions and the endings. A
 * question is moved by its handle, or with Alt and the arrow keys. The small
 * line under one says where it jumps to.
 */
function ParleyOutline({ content, selected, onSelect, onMove, onAdd, onWelcome, onEnding, onPaths, issues = [], notes = {}, className }: { content: FormContent; /** "welcome", or the id of a question or an ending. */ selected?: string; onSelect: (id: string) => void; onMove: (id: string, to: number) => void; onAdd: () => void; /** Adds the welcome. Leave it out when there is one. */ onWelcome?: () => void; onEnding: () => void; /** Opens the list of all rules. */ onPaths?: () => void; /** The ids of what has to be put right. */ issues?: string[]; /** How many open comments each part has. */ notes?: Record<string, number>; className?: string }) {
  const { questions, endings } = content
  const list = React.useRef<HTMLOListElement>(null)
  const [drag, setDrag] = React.useState<{ id: string; to: number }>()
  const [said, setSaid] = React.useState("")
  const jumps = questions.some((question) => question.rules?.length || question.next)

  /** The place a question lands in when it is let go at this height. */
  function placeAt(y: number, from: number) {
    const rows = [...(list.current?.children ?? [])]
    const over = rows.findIndex((one) => {
      const { top, height } = one.getBoundingClientRect()
      return y < top + height / 2
    })
    const to = over < 0 ? rows.length : over
    return to > from ? to - 1 : to
  }
  function move(id: string, to: number) {
    const from = questions.findIndex((one) => one.id === id)
    if (to < 0 || to >= questions.length || to === from) return
    onMove(id, to)
    setSaid(`Now question ${to + 1} of ${questions.length}`)
  }

  return (
    <nav aria-label="Parts of the form" className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-5", className)}>
      <section aria-label="Questions" className="grid grid-cols-[minmax(0,1fr)] gap-1">
        <div className="flex h-8 items-center justify-between ps-2">
          <h2 className="text-[13px] font-medium text-ink-2">Questions</h2>
          {jumps && onPaths && (
            <ParleyIconButton label="See all paths" size="sm" onClick={onPaths}>
              <SplitIcon />
            </ParleyIconButton>
          )}
        </div>
        {content.welcome ? (
          <button type="button" aria-current={selected === "welcome"} onClick={() => onSelect("welcome")} className={row}>
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-fill text-ink-2"><HandIcon play="none" className="size-4" /></span>
            <span className="min-w-0 flex-1 truncate"><span className="sr-only">Welcome: </span>{content.welcome.title || "Welcome"}</span>
            <Notes count={notes.welcome} />
          </button>
        ) : (
          onWelcome && (
            <button type="button" onClick={onWelcome} className={cn(row, "text-ink-2")}>
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-[8px] border border-dashed border-line-strong"><PlusIcon play="none" className="size-3.5" /></span>
              Add a welcome
            </button>
          )
        )}
        <ol ref={list} className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
          {questions.map((question, n) => {
            const targets = [...new Set([...(question.rules ?? []).map((rule) => rule.goTo), ...(question.next ? [question.next] : [])])]
            const from = drag ? questions.findIndex((one) => one.id === drag.id) : -1
            const lands = drag && drag.id !== question.id && drag.to === n
            return (
              <li key={question.id} className={cn("relative", n > 0 && question.joined && "ms-4 border-s-2 border-line-strong ps-1", drag?.id === question.id && "opacity-50", lands && (drag.to > from ? "after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand" : "before:absolute before:inset-x-2 before:-top-0.5 before:h-0.5 before:rounded-full before:bg-brand"))}>
                <button
                  type="button"
                  aria-current={selected === question.id}
                  aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                  onClick={() => onSelect(question.id)}
                  onKeyDown={(event) => {
                    if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
                    event.preventDefault()
                    move(question.id, n + (event.key === "ArrowUp" ? -1 : 1))
                  }}
                  className={cn(row, "pe-8")}
                >
                  <ParleyKind kind={question.kind} className={cn(selected === question.id && "bg-brand text-brand-ink")} />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className={cn("line-clamp-2 wrap-anywhere", !question.title && "text-ink-2")}>
                      <span className="me-1.5 text-ink-2 tabular-nums">{n + 1}</span>
                      {nameIn(question.title, content) || kindInfo(question.kind).label}
                    </span>
                    {targets.length > 0 && <span className="block truncate text-[12.5px] text-(--tint-ink)">{targets.length === 1 ? `Goes to ${sayPlace(content, targets[0])}` : `Goes ${targets.length} ways`}</span>}
                  </span>
                  <Notes count={notes[question.id]} />
                  {issues.includes(question.id) && (
                    <span className="text-danger-ink">
                      <CircleAlertIcon aria-hidden play="none" className="size-4" />
                      <span className="sr-only">Needs a look</span>
                    </span>
                  )}
                </button>
                <span
                  aria-hidden
                  title="Drag to move"
                  onPointerDown={(event) => {
                    if (event.button) return
                    event.preventDefault()
                    event.currentTarget.setPointerCapture(event.pointerId)
                    setDrag({ id: question.id, to: n })
                  }}
                  onPointerMove={(event) => drag && setDrag({ id: drag.id, to: placeAt(event.clientY, n) })}
                  onPointerUp={() => {
                    if (drag) move(drag.id, drag.to)
                    setDrag(undefined)
                  }}
                  onPointerCancel={() => setDrag(undefined)}
                  className="absolute inset-y-0 end-0.5 grid w-7 cursor-grab touch-none place-items-center text-ink-3 active:cursor-grabbing"
                >
                  <GripVerticalIcon play="none" className="size-4" />
                </span>
              </li>
            )
          })}
        </ol>
        <ParleyButton kind="tint" onClick={onAdd} className="mt-1.5 w-full">
          <PlusIcon />
          Add a question
        </ParleyButton>
      </section>
      <section aria-label="Endings" className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
        <div className="flex h-8 items-center justify-between ps-2">
          <h2 className="text-[13px] font-medium text-ink-2">Endings</h2>
          <ParleyIconButton label="Add an ending" size="sm" onClick={onEnding}>
            <PlusIcon />
          </ParleyIconButton>
        </div>
        {endings.map((ending) => (
          <button key={ending.id} type="button" aria-current={selected === ending.id} onClick={() => onSelect(ending.id)} className={row}>
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-fill text-ink-2"><FlagIcon play="none" className="size-4" /></span>
            <span className="min-w-0 flex-1 truncate">{nameIn(ending.title, content) || "Ending"}</span>
            <Notes count={notes[ending.id]} />
            {issues.includes(ending.id) && <CircleAlertIcon aria-label="Needs a look" play="none" className="size-4 text-danger-ink" />}
          </button>
        ))}
      </section>
      <p role="status" className="sr-only">{said}</p>
    </nav>
  )
}

/** How many comments are open on a part. */
const Notes = ({ count = 0 }: { count?: number }) =>
  count > 0 && (
    <span className="flex shrink-0 items-center gap-0.5 text-[12.5px] text-(--tint-ink) tabular-nums">
      <MessageTextIcon aria-hidden play="none" className="size-4" />
      {count}
      <span className="sr-only">{count === 1 ? " comment" : " comments"}</span>
    </span>
  )

export { ParleyOutline }

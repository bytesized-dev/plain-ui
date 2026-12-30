"use client"

import * as React from "react"

import { ArchiveIcon } from "@/components/icons/archive"
import { ClockIcon } from "@/components/icons/clock"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { clamp, Face, panel, type Person, Problem, Said, useDrag, useSpring, useWidth } from "@/lib/motion-parts"

/*
 * Job: empty an inbox with one hand. Push a message to the right to archive it,
 * to the left to see it later. The colour fills up behind it, the sign jumps
 * when it is far enough, and letting go before that brings it back.
 */

export type SwipeMessage = { id: string; from: Omit<Person, "id">; subject: string; text: string; when: string; unread?: boolean }
export type SwipeAction = "archive" | "later"
export type SwipeRowLabels = { archive: string; later: string; undo: string; archived: string; snoozed: string; empty: string; failed: string }
const LABELS: SwipeRowLabels = { archive: "Archive", later: "Later", undo: "Undo", archived: "Archived", snoozed: "Back tomorrow at 9:00", empty: "All clear", failed: "It is back in your inbox. Try again." }

type Props = Omit<React.ComponentProps<"section">, "children"> & {
  messages: SwipeMessage[]
  onAction: (id: string, action: SwipeAction) => SaveAnswer | Promise<SaveAnswer>
  onUndo?: (id: string) => SaveAnswer | Promise<SaveAnswer>
  labels?: Partial<SwipeRowLabels>
}

export function SwipeRow({ messages, onAction, onUndo, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [gone, setGone] = React.useState<Record<string, SwipeAction>>({})
  const [last, setLast] = React.useState<{ id: string; action: SwipeAction } | null>(null)
  const [problem, setProblem] = React.useState("")
  const back = (id: string) => setGone((all) => Object.fromEntries(Object.entries(all).filter(([one]) => one !== id)))

  async function act(id: string, action: SwipeAction) {
    setGone((all) => ({ ...all, [id]: action }))
    setLast({ id, action })
    setProblem("")
    const answer = await attempt(() => onAction(id, action), words.failed)
    if (answer.ok) return
    back(id)
    setLast(null)
    setProblem(answer.message)
  }
  async function undo() {
    if (!last) return
    const was = last
    back(was.id)
    setLast(null)
    const answer = await attempt(() => onUndo?.(was.id), words.failed)
    if (answer.ok) return
    setGone((all) => ({ ...all, [was.id]: was.action }))
    setProblem(answer.message)
  }
  const says = last ? (last.action === "archive" ? words.archived : words.snoozed) : ""
  const empty = messages.every((one) => gone[one.id])

  return (
    <section data-slot="swipe-row" className={cn("w-full max-w-[348px] text-[13px]", className)} {...props}>
      <div className={cn(panel, "relative overflow-hidden rounded-[26px]")}>
        <ul>
          {messages.map((one) => (
            <Row key={one.id} message={one} words={words} gone={gone[one.id]} onAct={(action) => act(one.id, action)} />
          ))}
        </ul>
        <div className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-plain motion-reduce:transition-none", empty ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
          <p className="overflow-hidden text-center text-[17px] font-medium">
            <span className="block py-9">{words.empty}</span>
          </p>
        </div>
      </div>
      <div className="flex h-9 items-end justify-center">
        {problem ? (
          <Problem>{problem}</Problem>
        ) : (
          <p key={last?.id ?? ""} inert={!last} className={cn("flex items-center gap-2 text-ink-2", last ? "animate-in fade-in slide-in-from-top-2 duration-300 motion-reduce:animate-none" : "invisible")}>
            {says}
            {onUndo && (
              <button type="button" onClick={undo} className="rounded-full px-1.5 py-0.5 font-medium text-ink focus-ring">
                {words.undo}
              </button>
            )}
          </p>
        )}
      </div>
      <Said>{says}</Said>
    </section>
  )
}

const FAR = 104

function Row({ message, words, gone, onAct }: { message: SwipeMessage; words: SwipeRowLabels; gone?: SwipeAction; onAct: (action: SwipeAction) => void }) {
  const [box, width] = useWidth<HTMLDivElement>(348)
  const front = React.useRef<HTMLDivElement>(null)
  const under = React.useRef<HTMLDivElement>(null)
  const signs = React.useRef<Record<SwipeAction, HTMLSpanElement | null>>({ archive: null, later: null })
  const from = React.useRef(0)
  const [over, setOver] = React.useState<SwipeAction | null>(null)

  const x = useSpring(
    0,
    (value) => {
      if (front.current) {
        front.current.style.transform = value ? `translateX(${value}px)` : ""
        front.current.style.borderRadius = value ? "20px" : ""
      }
      const side: SwipeAction = value >= 0 ? "archive" : "later"
      if (under.current) {
        under.current.style.opacity = Math.abs(value) < 1 ? "0" : "1"
      }
      for (const name of ["archive", "later"] as const) {
        const node = signs.current[name]
        if (!node) continue
        const by = name === side ? Math.abs(value) : 0
        /* The sign stays in the middle of the gap until the row is far, then goes along with its edge. */
        const at = by > FAR ? by - FAR / 2 - 6 : Math.max(18, by / 2)
        node.style.transform = `translateX(${(name === "archive" ? 1 : -1) * (at - 12)}px)`
        node.style.opacity = String(clamp((by - 16) / 40, 0, 1))
      }
    },
    { stiffness: 320, damping: 27 }
  )
  React.useEffect(() => {
    x.to(gone === "archive" ? width + 30 : gone === "later" ? -width - 30 : 0)
  }, [gone, width, x])

  const drag = useDrag({
    start: () => {
      if (gone) return false
      from.current = x.value()
    },
    move: ({ dx, dy }) => {
      if (Math.abs(dx) < 6 && Math.abs(dy) > Math.abs(dx)) return
      const value = from.current + dx
      x.set(value)
      setOver(value > FAR ? "archive" : value < -FAR ? "later" : null)
    },
    end: ({ vx }) => {
      const value = x.value()
      const action = value > FAR || (value > 30 && vx > 700) ? "archive" : value < -FAR || (value < -30 && vx < -700) ? "later" : null
      setOver(null)
      if (action) onAct(action)
      else x.to(0, clamp(vx, -1500, 1500))
    },
  })
  const will = gone ?? over
  const icon = (name: SwipeAction) => (
    <span ref={(node) => void (signs.current[name] = node)} className={cn("absolute top-1/2 -mt-3 flex size-6 items-center justify-center opacity-0 transition-[color] duration-200", will === "archive" ? "text-white dark:text-black" : will === "later" ? "text-page" : "text-ink", name === "archive" ? "left-0" : "right-0")}>
      <span className="flex transition-[scale] duration-300 ease-spring motion-reduce:transition-none" style={{ scale: over === name || gone === name ? 1.3 : 0.9 }}>
        {name === "archive" ? <ArchiveIcon className="size-5" /> : <ClockIcon className="size-5" />}
      </span>
    </span>
  )

  return (
    <li inert={Boolean(gone)} className="grid transition-[grid-template-rows] duration-[360ms] ease-plain motion-reduce:transition-none" style={{ gridTemplateRows: gone ? "0fr" : "1fr", transitionDelay: gone ? "170ms" : "0ms" }}>
      <div ref={box} className="relative min-h-0 overflow-hidden">
        {/* Quiet until the row is far enough. Then the colour says what letting go does. */}
        <div ref={under} aria-hidden className={cn("absolute inset-0 transition-[background-color] duration-200", will === "archive" ? "bg-brand" : will === "later" ? "bg-ink" : "bg-ink/10")} />
        {icon("archive")}
        {icon("later")}
        <div ref={front} {...drag} className="group relative flex h-[76px] cursor-grab touch-pan-y items-center gap-3 bg-surface px-4 select-none active:cursor-grabbing dark:bg-[color-mix(in_srgb,var(--fill),var(--surface)_35%)]">
          <Face person={message.from} size={42} />
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 text-[14px] font-medium">
                <span className="truncate">{message.from.name}</span>
                {message.unread && <span className="size-1.5 shrink-0 rounded-full bg-brand" />}
              </span>
              <span className="shrink-0 text-[12px] text-ink-2 transition-opacity group-focus-within:opacity-0 group-hover:opacity-0">{message.when}</span>
            </p>
            <p className="truncate">
              {message.subject} <span className="text-ink-2">{message.text}</span>
            </p>
          </div>
          {/* The same two, for a mouse and the keyboard. */}
          <span className="absolute top-2.5 right-3 flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:hidden">
            {(["later", "archive"] as const).map((name) => (
              <button key={name} type="button" aria-label={`${words[name]}: ${message.subject}`} title={words[name]} onPointerDown={(event) => event.stopPropagation()} onClick={() => onAct(name)} className="flex size-7 items-center justify-center rounded-full bg-fill text-ink transition-colors hover:bg-ink hover:text-page focus-ring dark:bg-raised">
                {name === "archive" ? <ArchiveIcon className="size-3.5" /> : <ClockIcon className="size-3.5" />}
              </button>
            ))}
          </span>
        </div>
      </div>
    </li>
  )
}

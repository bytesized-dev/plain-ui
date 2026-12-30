"use client"

import * as React from "react"

import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { CheckIcon } from "@/components/icons/check"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { lessMotion } from "@/lib/less-motion"
import { cn } from "@/lib/utils"

import { Problem, Roll, Said, Swap } from "@/lib/motion-parts"

/*
 * Job: send something, with a few seconds to take it back. The button is the
 * timer: it opens into a longer pill, its own edge runs down, and it closes
 * again, sent or not. The message leaves when the edge has run out.
 */

export type UndoSendLabels = { send: string; sending: string; undo: string; sent: string; failed: string }

const LABELS: UndoSendLabels = { send: "Send", sending: "Sending in", undo: "Undo", sent: "Sent", failed: "It was not sent. Try again." }

type Props = Omit<React.ComponentProps<"div">, "children"> & {
  /** Sends it. Called when the time to take it back is over. */
  onSend: () => SaveAnswer | Promise<SaveAnswer>
  onUndo?: () => void
  seconds?: number
  labels?: Partial<UndoSendLabels>
}

export function UndoSend({ onSend, onUndo, seconds = 5, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [state, setState] = React.useState<"idle" | "waiting" | "saving" | "sent">("idle")
  const [left, setLeft] = React.useState(seconds)
  const [problem, setProblem] = React.useState("")
  const edge = React.useRef<SVGRectElement>(null)
  const button = React.useRef<HTMLButtonElement>(null)
  const until = React.useRef(0)
  const send = React.useRef(onSend)
  React.useEffect(() => {
    send.current = onSend
  })

  React.useEffect(() => {
    if (state !== "waiting") return
    let frame = 0
    const tick = () => {
      const rest = Math.max(0, until.current - performance.now()) / 1000
      setLeft(Math.ceil(rest))
      if (edge.current) edge.current.style.strokeDashoffset = String(lessMotion() ? 1 - Math.ceil(rest) / seconds : 1 - rest / seconds)
      if (rest > 0) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state, seconds])

  React.useEffect(() => {
    if (state !== "sent") return
    const timer = setTimeout(() => setState("idle"), 1800)
    return () => clearTimeout(timer)
  }, [state])

  /* On a timer of its own, so it is also sent when someone leaves the page before the time is up. */
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  async function go() {
    setState("saving")
    const answer = await attempt(() => send.current(), words.failed)
    setProblem(answer.ok ? "" : answer.message)
    setState(answer.ok ? "sent" : "idle")
  }

  function press() {
    setProblem("")
    if (state === "idle") {
      until.current = performance.now() + seconds * 1000
      setLeft(seconds)
      setState("waiting")
      timer.current = setTimeout(go, seconds * 1000)
    } else if (state === "waiting") {
      clearTimeout(timer.current)
      setState("idle")
      onUndo?.()
    }
  }

  const waiting = state === "waiting"
  return (
    <div data-slot="undo-send" className={cn("flex flex-col items-center gap-3", className)} {...props}>
      <button
        ref={button}
        type="button"
        onClick={press}
        onKeyDown={(event) => event.key === "Escape" && waiting && press()}
        aria-label={waiting ? words.undo : undefined}
        aria-disabled={state === "saving" || undefined}
        className={cn(
          "group relative inline-flex h-12 items-center overflow-hidden rounded-full text-[15px] font-medium transition-[background-color,color,scale,box-shadow] duration-300 ease-plain select-none focus-ring active:scale-[0.97] motion-reduce:active:scale-100",
          waiting ? "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--line),0_8px_24px_-10px_rgb(0_0_0/0.25)] dark:bg-fill" : "bg-ink text-page"
        )}
      >
        <Swap id={state === "saving" ? "waiting" : state} from={10}>
          {state === "idle" ? (
            <span className="inline-flex items-center gap-2 ps-5 pe-2">
              {words.send}
              <span className="flex size-8 items-center justify-center rounded-full bg-page/15">
                <ArrowUpIcon className="size-4" />
              </span>
            </span>
          ) : state === "sent" ? (
            <span className="inline-flex items-center gap-2 px-5">
              <CheckIcon play="mount" className="size-4.5" />
              {words.sent}
            </span>
          ) : (
            <span className="inline-flex items-center ps-5 pe-1.5">
              <span className="inline-flex items-baseline gap-1.5">
                <span className="text-ink-2">{words.sending}</span>
                <Roll>{String(Math.max(1, left))}</Roll>
              </span>
              <span className="ms-4 rounded-full bg-fill px-4 py-2 text-[14px] transition-colors group-hover:bg-hover dark:bg-raised">{words.undo}</span>
            </span>
          )}
        </Swap>
        <svg aria-hidden className={cn("pointer-events-none absolute inset-0 size-full transition-opacity duration-200", !waiting && "opacity-0")}>
          <rect ref={edge} x={1} y={1} rx={23} pathLength={1} fill="none" strokeWidth={2} strokeDasharray="1 1" strokeLinecap="round" className="stroke-brand" style={{ width: "calc(100% - 2px)", height: "calc(100% - 2px)" }} />
        </svg>
      </button>
      <Problem>{problem}</Problem>
      <Said>{state === "sent" ? words.sent : waiting ? `${words.sending} ${seconds}. ${words.undo}` : ""}</Said>
    </div>
  )
}

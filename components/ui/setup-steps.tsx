"use client"

import * as React from "react"

import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { CheckIcon } from "@/components/icons/check"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { lessMotion } from "@/lib/less-motion"
import { cn } from "@/lib/utils"

/*
 * The first things to do in a new account, as a staircase. A ball stands on
 * the step someone looks at, and hops up when it is done. The steps can be
 * done in any order. When all are, the stairs become one level floor.
 */

export type SetupStep = {
  id: string
  title: string
  text: string
  /** The words on its button. */
  action: string
}

const HEIGHT = 196
const BALL = 30
const HOP = 0.36
const STEP = 1 / 240
const NONE: string[] = []

export type SetupStepsLabels = {
  progress: (done: number, total: number) => string
  previous: string
  next: string
  /** On the button of a step that is done. */
  done: string
  finishedTitle: string
  finishedText: string
  close: string
  failed: string
}

const LABELS: SetupStepsLabels = {
  progress: (done, total) => `${done} of ${total} done`,
  previous: "Previous step",
  next: "Next step",
  done: "Done",
  finishedTitle: "You are all set",
  finishedText: "Every step is done. You can find them again in your settings.",
  close: "Close",
  failed: "That did not work. Try again.",
}

type SetupStepsProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: string
  steps: SetupStep[]
  /** The ids of the ones that are done. Leave it out and the part keeps them. */
  done?: string[]
  defaultDone?: string[]
  /** Does the step. It counts as done when this ends well. It may be async, and answers `{ error }` when it did not work. */
  onDo?: (step: SetupStep) => SaveAnswer | Promise<SaveAnswer>
  /** Shown at the end, for closing the card. */
  onClose?: () => void
  /** Its words, for another language. */
  labels?: Partial<SetupStepsLabels>
}

export function SetupSteps({ title = "Get set up", steps, done, defaultDone = NONE, onDo, onClose, labels, className, ...props }: SetupStepsProps) {
  const words = { ...LABELS, ...labels }
  const [inner, setInner] = React.useState(defaultDone)
  const ready = done ?? inner
  const isDone = (step: SetupStep) => ready.includes(step.id)
  const [at, setAt] = React.useState(() => Math.max(0, steps.findIndex((step) => !(done ?? defaultDone).includes(step.id))))
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState("")
  const action = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const count = steps.filter(isDone).length
  const all = count === steps.length
  const step = steps[Math.min(at, steps.length - 1)]

  /* The app can know more than the card, such as when its list arrives late or starts over. Then the card goes to a step that is left. */
  const [seen, setSeen] = React.useState(ready)
  if (seen !== ready && (seen.length !== ready.length || seen.some((id, n) => id !== ready[n]))) {
    setSeen(ready)
    const left = [...steps.keys()].filter((n) => !isDone(steps[n]))
    const again = seen.some((id) => !ready.includes(id))
    if (left.length && (again || isDone(step))) setAt((!again && left.find((n) => n > at)) || left[0])
  }

  function go(to: number) {
    if (busy || to < 0 || to >= steps.length) return
    setProblem("")
    setAt(to)
  }

  async function act() {
    if (busy || isDone(step)) return
    setBusy(true)
    setProblem("")
    /* Read before the app answers: it may take the last button away by itself. */
    pressed.current = action.current === document.activeElement
    const answer = await attempt(() => onDo?.(step), words.failed)
    setBusy(false)
    if (!answer.ok) {
      pressed.current = false
      return setProblem(answer.message)
    }
    const now = [...ready, step.id]
    setInner(now)
    /* On to the next one that is left, or back to one that was skipped. */
    const left = [...steps.keys()].filter((n) => !now.includes(steps[n].id))
    const next = left.find((n) => n > at) ?? left[0]
    if (next === undefined) return
    pressed.current = false
    setAt(next)
  }

  /* The button that was pressed is gone after the last step, so the focus goes to what is said instead. */
  const end = React.useRef<HTMLParagraphElement>(null)
  const pressed = React.useRef(false)
  React.useEffect(() => {
    if (!all) return
    if (pressed.current && (!document.activeElement || document.activeElement === document.body)) end.current?.focus({ preventScroll: true })
    pressed.current = false
  }, [all])

  if (!steps.length) return null
  return (
    <section
      data-slot="setup-steps"
      aria-labelledby={`${id}-title`}
      className={cn("w-full max-w-[360px] rounded-[26px] border border-line bg-surface p-2 text-[length:var(--fs-ui)] text-ink shadow-(--elev-card)", className)}
      {...props}
    >
      <Stairs count={steps.length} done={steps.map(isDone)} at={Math.min(at, steps.length - 1)} all={all} onPick={go} />
      <div className="px-3 pt-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h3 id={`${id}-title`} className="text-[13px] text-ink-2">
            {title}
          </h3>
          <p role="status" className="text-[13px] text-ink-2 tabular-nums">
            {words.progress(count, steps.length)}
          </p>
        </div>
        {all ? (
          <div key="all" className="animate-in duration-(--motion-slow) fade-in-0 motion-safe:slide-in-from-bottom-2">
            <p ref={end} tabIndex={-1} className="mt-3 text-[17px] font-medium outline-none">{words.finishedTitle}</p>
            <p className="mt-1 min-h-[2lh] text-ink-2">{words.finishedText}</p>
          </div>
        ) : (
          <div key={step.id} className="animate-in duration-(--motion-slow) fade-in-0 motion-safe:slide-in-from-bottom-2">
            <p className="mt-3 text-[17px] font-medium break-words">{step.title}</p>
            <p className="mt-1 min-h-[2lh] break-words text-ink-2">{step.text}</p>
          </div>
        )}
        <div className="mt-4 flex gap-2">
          {all ? (
            onClose && (
              <Button type="button" size="lg" className="flex-1" onClick={onClose}>
                {words.close}
              </Button>
            )
          ) : (
            <>
              <Button type="button" variant="secondary" size="icon-lg" aria-label={words.previous} aria-disabled={at === 0 || undefined} onClick={() => go(at - 1)}>
                <ArrowLeftIcon className="rtl:-scale-x-100" />
              </Button>
              <Button type="button" variant="secondary" size="icon-lg" aria-label={words.next} aria-disabled={at === steps.length - 1 || undefined} onClick={() => go(at + 1)}>
                <ArrowRightIcon className="rtl:-scale-x-100" />
              </Button>
              <Button ref={action} type="button" size="lg" className="flex-1" aria-disabled={busy || isDone(step) || undefined} onClick={act}>
                {busy ? <Spinner /> : isDone(step) ? <CheckIcon play="none" /> : null}
                {isDone(step) ? words.done : step.action}
              </Button>
            </>
          )}
        </div>
        <p role="status" className={cn("text-center text-[13px] text-danger-ink", problem && "mt-3")}>
          {problem}
        </p>
      </div>
    </section>
  )
}

type Stair = { high: number; to: number; speed: number; /** How far it gives under a weight. */ dip: number; dipSpeed: number }
type Hopper = { stairs: Stair[]; /** Where the ball stands, or came from. */ from: number; next: number | null; t: number; goal: number; squash: number; squashSpeed: number; big: boolean }

const stairHeight = (n: number, count: number, all: boolean) => (all ? 74 : count < 2 ? 60 : 30 + (n / (count - 1)) * 92)

function Stairs({ count, done, at, all, onPick }: { count: number; done: boolean[]; at: number; all: boolean; onPick: (n: number) => void }) {
  const box = React.useRef<HTMLDivElement>(null)
  const ball = React.useRef<HTMLSpanElement>(null)
  const nodes = React.useRef<(HTMLElement | null)[]>([])
  const frame = React.useRef(0)
  const hopper = React.useRef<Hopper>(null)
  const goal = all ? Math.floor((count - 1) / 2) : at

  const draw = React.useCallback(() => {
    const now = hopper.current
    if (!now || !box.current || !ball.current) return
    now.stairs.forEach((stair, n) => {
      const node = nodes.current[n]
      if (node) node.style.transform = `translate3d(0, ${(HEIGHT - stair.high + stair.dip).toFixed(2)}px, 0)`
    })
    const middle = (n: number) => {
      const node = nodes.current[n]
      return node ? node.offsetLeft + node.offsetWidth / 2 : 0
    }
    const top = (n: number) => HEIGHT - now.stairs[n].high + now.stairs[n].dip
    let x = middle(now.from)
    let y = top(now.from)
    let stretch = 0
    if (now.next !== null) {
      const { t } = now
      const up = now.big ? 60 : 40
      x += (middle(now.next) - x) * t
      y += (top(now.next) - y) * t - up * 4 * t * (1 - t)
      /* Long where it is fast, round at the top. */
      stretch = Math.abs(1 - 2 * t) * 0.1
    }
    const flat = now.squash - stretch
    ball.current.style.transform = `translate3d(${(x - BALL / 2).toFixed(2)}px, ${(y - BALL).toFixed(2)}px, 0) scale(${(1 + flat * 0.8).toFixed(3)}, ${(1 - flat).toFixed(3)})`
  }, [])

  const play = React.useCallback(() => {
    const now = hopper.current
    if (!now) return
    if (lessMotion()) {
      for (const stair of now.stairs) Object.assign(stair, { high: stair.to, speed: 0, dip: 0, dipSpeed: 0 })
      Object.assign(now, { from: now.goal, next: null, squash: 0, squashSpeed: 0, big: false })
      return draw()
    }
    if (frame.current) return
    let last = performance.now()
    let left = 0
    const tick = (stamp: number) => {
      left += Math.min(0.05, Math.max(0, stamp - last) / 1000)
      last = stamp
      /* A frame can be too short for a step. That is not the end. */
      let busy = true
      for (; left >= STEP; left -= STEP) busy = move(now)
      draw()
      frame.current = busy ? requestAnimationFrame(tick) : 0
    }
    frame.current = requestAnimationFrame(tick)
  }, [draw])

  React.useLayoutEffect(() => {
    const now = (hopper.current ??= { stairs: [], from: goal, next: null, t: 0, goal, squash: 0, squashSpeed: 0, big: false })
    const first = now.stairs.length !== count
    if (first) {
      now.stairs = Array.from({ length: count }, (_, n) => ({ high: stairHeight(n, count, all), to: stairHeight(n, count, all), speed: 0, dip: 0, dipSpeed: 0 }))
      now.from = goal
      now.next = null
    }
    now.stairs.forEach((stair, n) => (stair.to = stairHeight(n, count, all)))
    now.big = all && !first
    now.goal = goal
    if (first) draw()
    else play()
  }, [count, goal, all, draw, play])

  React.useEffect(() => {
    const watch = new ResizeObserver(draw)
    if (box.current) watch.observe(box.current)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [draw])

  /** A tap on the ball or on its step makes it jump on the spot. */
  function press(n: number) {
    const now = hopper.current
    if (now && now.next === null && n === now.from) {
      now.next = n
      now.t = 0
      play()
    }
    if (!all) onPick(n)
  }

  return (
    <div ref={box} aria-hidden dir="ltr" className="relative flex gap-1 overflow-hidden rounded-[18px] bg-fill px-3 select-none" style={{ height: HEIGHT }}>
      {Array.from({ length: count }, (_, n) => (
        <span
          key={n}
          ref={(node) => {
            nodes.current[n] = node
          }}
          onPointerEnter={(event) => {
            const stair = hopper.current?.stairs[n]
            if (!stair || event.pointerType !== "mouse" || lessMotion()) return
            stair.dipSpeed += 90
            play()
          }}
          onClick={() => press(n)}
          className="relative block min-w-0 flex-1 cursor-pointer will-change-transform"
          style={{ height: HEIGHT + 20 }}
        >
          <span className={cn("absolute inset-0 flex justify-center rounded-t-[12px] pt-2.5 text-[13px] font-medium transition-colors duration-(--motion-slow) ease-plain", done[n] ? "bg-brand text-brand-ink" : "bg-raised text-ink-3")}>
            {done[n] ? <CheckIcon play="mount" className="size-4" /> : n + 1}
          </span>
        </span>
      ))}
      <span ref={ball} onClick={() => press(hopper.current?.from ?? at)} className="absolute top-0 left-0 cursor-pointer rounded-full bg-ink bg-[radial-gradient(circle_at_36%_28%,rgb(255_255_255/0.38),transparent_46%)] shadow-[inset_0_-4px_7px_-3px_rgb(128_128_128/0.55),inset_0_3px_5px_-2px_rgb(255_255_255/0.5)]" style={{ width: BALL, height: BALL, transformOrigin: "50% 100%" }} />
    </div>
  )
}

function move(now: Hopper) {
  let busy = false
  for (const stair of now.stairs) {
    stair.speed += ((stair.to - stair.high) * 150 - stair.speed * 17) * STEP
    stair.high += stair.speed * STEP
    stair.dipSpeed += (-stair.dip * 420 - stair.dipSpeed * 17) * STEP
    stair.dip += stair.dipSpeed * STEP
    if (Math.abs(stair.to - stair.high) > 0.1 || Math.abs(stair.speed) > 1 || Math.abs(stair.dip) > 0.1 || Math.abs(stair.dipSpeed) > 1) busy = true
  }
  now.squashSpeed += (-now.squash * 520 - now.squashSpeed * 18) * STEP
  now.squash += now.squashSpeed * STEP
  if (Math.abs(now.squash) > 0.004 || Math.abs(now.squashSpeed) > 0.05) busy = true

  if (now.next === null && now.goal !== now.from) {
    now.next = now.from + Math.sign(now.goal - now.from)
    now.t = 0
  }
  if (now.next !== null) {
    busy = true
    /* A long way is quicker for each step. */
    const far = Math.abs(now.goal - now.from)
    now.t += STEP / (now.big && far <= 1 ? 0.55 : far > 2 ? HOP * 0.72 : HOP)
    if (now.t >= 1) {
      now.from = now.next
      now.next = null
      now.stairs[now.from].dipSpeed += now.big ? 210 : 130
      now.squashSpeed += now.big ? 8 : 5.5
      if (now.from === now.goal) now.big = false
    }
  }
  return busy
}

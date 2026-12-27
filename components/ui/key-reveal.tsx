"use client"

import * as React from "react"

import { EyeIcon } from "@/components/icons/eye"
import { EyeOffIcon } from "@/components/icons/eye-off"
import { RefreshCwIcon } from "@/components/icons/refresh-cw"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { attempt, type ActionError } from "@/lib/block-utils"
import { lessMotion } from "@/lib/less-motion"
import { cn } from "@/lib/utils"

/*
 * A secret key that nobody reads over a shoulder. Every character is a tile
 * that lies face down. The tiles under the pointer turn while it is there, a
 * button turns all of them for a few seconds, and copying needs none of it.
 */

const COLUMNS = 8
/** How long the question has to stand before an answer counts, in milliseconds. */
const READ = 400
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"

export type KeyRevealLabels = {
  show: string
  hide: string
  roll: string
  /** What the button asks before the second press. */
  confirm: string
  rolling: string
  copy: string
  failed: string
  /** Read out by a screen reader once the key is open. */
  spoken: (key: string) => string
}

const LABELS: KeyRevealLabels = {
  show: "Show the key",
  hide: "Hide the key",
  roll: "New key",
  confirm: "Stop the old key?",
  rolling: "Making it",
  copy: "Copy",
  failed: "The key did not change. Try again.",
  spoken: (key) => `The key is ${key}`,
}

type KeyRevealProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** What the key is for. */
  name?: string
  /** The part everyone may see, such as "live_". */
  prefix?: string
  /** The rest of it. The copy button copies both. */
  secret: string
  /** How long all of it stays open, in seconds. */
  hideAfter?: number
  /** Makes a new key and answers it, or `{ error }`. Hand it back as `secret` too. */
  onRoll?: () => string | ActionError | Promise<string | ActionError>
  /** Its words, for another language. */
  labels?: Partial<KeyRevealLabels>
}

export function KeyReveal({ name = "Secret key", prefix = "", secret, hideAfter = 10, onRoll, labels, className, ...props }: KeyRevealProps) {
  const words = { ...LABELS, ...labels }
  const [open, setOpen] = React.useState(false)
  /* Counts up with each opening, so the line below starts anew. */
  const [round, setRound] = React.useState(0)
  /* The turn starts here and spreads. */
  const [from, setFrom] = React.useState(0)
  const [lens, setLens] = React.useState<readonly number[]>([])
  const [asks, setAsks] = React.useState(false)
  /* The question stood long enough to be read. */
  const read = React.useRef(false)
  const [rolling, setRolling] = React.useState(false)
  const [scramble, setScramble] = React.useState<string | null>(null)
  const [problem, setProblem] = React.useState("")
  const plate = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const letters = Array.from(scramble ?? secret)

  function show(on: boolean, at = letters.length - 1) {
    setFrom(at)
    setOpen(on)
    if (on) setRound((n) => n + 1)
  }
  React.useEffect(() => {
    if (!open || rolling || scramble !== null) return
    const timer = setTimeout(() => {
      setFrom(0)
      setOpen(false)
    }, hideAfter * 1000)
    return () => clearTimeout(timer)
  }, [open, round, rolling, scramble, hideAfter])
  /* Another tab or app is in front, so nobody is reading it here. */
  React.useEffect(() => {
    const away = () => document.hidden && setOpen(false)
    document.addEventListener("visibilitychange", away)
    return () => document.removeEventListener("visibilitychange", away)
  }, [])
  React.useEffect(() => {
    if (!asks) return
    read.current = false
    const soon = setTimeout(() => (read.current = true), READ)
    const timer = setTimeout(() => setAsks(false), 4000)
    return () => {
      clearTimeout(soon)
      clearTimeout(timer)
    }
  }, [asks])

  function peek(event: React.PointerEvent) {
    const tiles = plate.current?.children
    if (!tiles || open) return
    const near: number[] = []
    for (let n = 0; n < letters.length; n++) {
      const box = tiles[n].getBoundingClientRect()
      if (Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2) < box.width * 1.15) near.push(n)
    }
    setLens((now) => (now.join() === near.join() ? now : near))
  }

  /** Copied, and every tile says so in turn. */
  function wave() {
    if (lessMotion()) return
    Array.from(plate.current?.children ?? []).forEach((tile, n) => {
      const delay = ((n % COLUMNS) + Math.floor(n / COLUMNS)) * 32
      tile.animate([{ translate: "0 0" }, { translate: "0 -5px", offset: 0.35 }, { translate: "0 1px", offset: 0.7 }, { translate: "0 0" }], { duration: 420, delay, easing: "ease-out" })
      tile.firstElementChild?.animate([{ filter: "none" }, { boxShadow: "0 0 0 1.5px var(--brand)", offset: 0.35 }, { boxShadow: "0 0 0 1.5px transparent" }], { duration: 560, delay })
    })
  }

  const alive = React.useRef(true)
  React.useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  async function roll() {
    if (rolling) return
    if (!asks) return setAsks(true)
    /* The second half of a double click is not an answer. */
    if (!read.current) return
    setAsks(false)
    setProblem("")
    setRolling(true)
    const old = Array.from(secret)
    const noise = (keep: string[], done: number) => keep.map((letter, n) => (n < done ? letter : LETTERS[Math.floor(Math.random() * LETTERS.length)])).join("")
    const calm = lessMotion()
    let spin: ReturnType<typeof setInterval> | undefined
    if (!calm) {
      show(true, 0)
      spin = setInterval(() => setScramble(noise(old, 0)), 55)
    }
    const answer = await attempt(() => onRoll!(), words.failed)
    clearInterval(spin)
    if (!alive.current) return
    if (!answer.ok) {
      setScramble(null)
      setRolling(false)
      setOpen(false)
      return setProblem(answer.message)
    }
    const fresh = Array.from(answer.value)
    /* The new one settles from the first tile to the last. */
    for (let done = 0; !calm && done <= fresh.length && alive.current; done++) {
      setScramble(noise(fresh, done))
      await new Promise((next) => setTimeout(next, 28))
    }
    if (!alive.current) return
    setScramble(null)
    setRolling(false)
    /* Nobody asked to see it in a tab that is at the back. */
    if (document.hidden) setOpen(false)
    else show(true, 0)
  }

  return (
    <section
      data-slot="key-reveal"
      aria-labelledby={`${id}-title`}
      className={cn("w-full max-w-[360px] rounded-[26px] border border-line bg-surface p-2 text-[length:var(--fs-ui)] text-ink shadow-(--elev-card)", className)}
      {...props}
    >
      <div className="relative overflow-hidden rounded-[18px] bg-fill px-4 pt-4 pb-5 select-none">
        <div
          ref={plate}
          aria-hidden
          dir="ltr"
          onPointerMove={peek}
          onPointerDown={peek}
          onPointerLeave={() => setLens([])}
          onPointerUp={(event) => event.pointerType !== "mouse" && setLens([])}
          onPointerCancel={() => setLens([])}
          className="grid touch-pan-y gap-1.5"
          style={{ gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))` }}
        >
          {letters.map((letter, n) => (
            <Tile
              key={n}
              letter={letter}
              open={open || lens.includes(n)}
              /* The ones the pointer left fall back slowly, so it leaves a trail. */
              slow={!open && !lens.includes(n)}
              delay={open || lens.length === 0 ? Math.hypot((n % COLUMNS) - (from % COLUMNS), Math.floor(n / COLUMNS) - Math.floor(from / COLUMNS)) * 26 : 0}
            />
          ))}
        </div>
        {open && !rolling && (
          <span key={round} aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-brand motion-safe:animate-[key-reveal-time_linear_forwards] motion-reduce:hidden" style={{ animationDuration: `${hideAfter}s` }} />
        )}
        <style>{"@keyframes key-reveal-time { to { transform: scaleX(0) } }"}</style>
      </div>
      <div className="flex items-center justify-between gap-3 px-3 pt-4">
        <div className="min-w-0">
          <h3 id={`${id}-title`} className="truncate font-medium">
            {name}
          </h3>
          <p className="mt-0.5 truncate font-mono text-[13px] text-ink-2">
            {prefix}…{!rolling && letters.slice(-4).join("")}
          </p>
          <p className="sr-only" role="status">
            {open && !rolling ? words.spoken(`${prefix}${secret}`) : ""}
          </p>
        </div>
        <Button type="button" variant="secondary" size="icon-md" aria-label={open ? words.hide : words.show} aria-disabled={rolling || undefined} onClick={() => !rolling && show(!open, open ? 0 : COLUMNS * Math.ceil(letters.length / COLUMNS) - 1)}>
          {open ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
      </div>
      <div className="flex gap-2 px-3 pt-4 pb-3">
        {onRoll && (
          <Button type="button" size="lg" variant={asks ? "destructive" : "secondary"} className="flex-1" aria-disabled={rolling || undefined} onKeyDown={(event) => event.repeat && event.preventDefault()} onClick={roll}>
            {!asks && <RefreshCwIcon />}
            {rolling ? words.rolling : asks ? words.confirm : words.roll}
          </Button>
        )}
        <CopyButton value={`${prefix}${secret}`} variant="default" size="lg" className="flex-1 text-primary-foreground [&_svg]:text-current" disabled={rolling} onClick={wave}>
          {words.copy}
        </CopyButton>
      </div>
      <p role="status" className={cn("text-center text-[13px] text-danger-ink", problem && "px-3 pb-3")}>
        {problem}
      </p>
    </section>
  )
}

function Tile({ letter, open, slow, delay }: { letter: string; open: boolean; slow: boolean; delay: number }) {
  /* The letter is on the page only while its tile is up, or on its way down. */
  const [there, setThere] = React.useState(open)
  if (open && !there) setThere(true)
  React.useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setThere(false), 800)
    return () => clearTimeout(timer)
  }, [open])
  const face = "absolute inset-0 flex items-center justify-center rounded-[8px] backface-hidden"
  return (
    <span className="block aspect-[1/1.12] perspective-[220px]">
      <span
        className="relative block size-full rounded-[8px] transition-transform ease-plain transform-3d motion-reduce:transition-none"
        style={{ transform: open ? "rotateX(180deg)" : "none", transitionDuration: slow ? "520ms" : "300ms", transitionDelay: `${delay}ms` }}
      >
        <span className={cn(face, "bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-raised")}>
          <span className="size-1.5 rounded-full bg-ink-3/70" />
        </span>
        <span className={cn(face, "bg-ink font-mono text-[16px] font-medium text-page")} style={{ transform: "rotateX(180deg)" }}>
          {there ? letter : ""}
        </span>
      </span>
    </span>
  )
}

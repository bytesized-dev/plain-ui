"use client"

import * as React from "react"

import { TrashIcon } from "@/components/icons/trash"
import { type SaveAnswer } from "@/lib/block-utils"
import { lessMotion } from "@/lib/less-motion"
import { cn } from "@/lib/utils"

import { panel, Problem, Said, useSave } from "@/lib/motion-parts"

/*
 * Job: delete something for good, without a dialog. Red grows out of the button
 * under the finger until it is the whole row, and goes back in when you let go
 * early. A full row folds shut and the others close the gap.
 */

export type HoldItem = { id: string; name: string; detail: string; picture?: string }
export type HoldDeleteLabels = { hold: (name: string) => string; keep: string; deleted: (name: string) => string; empty: string; failed: string }

const LABELS: HoldDeleteLabels = {
  hold: (name) => `Hold to delete ${name}`,
  keep: "Keep holding",
  deleted: (name) => `${name} deleted`,
  empty: "Nothing left",
  failed: "It is still there. Try again.",
}

type Props = Omit<React.ComponentProps<"section">, "children"> & {
  items: HoldItem[]
  onDelete: (id: string) => SaveAnswer | Promise<SaveAnswer>
  /** How long to hold, in milliseconds. */
  hold?: number
  labels?: Partial<HoldDeleteLabels>
}

export function HoldDelete({ items, onDelete, hold = 900, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [gone, setGone] = React.useState<string[]>([])
  const [said, setSaid] = React.useState("")
  const { problem, save, setProblem } = useSave()
  const left = items.filter((item) => !gone.includes(item.id))

  async function remove(item: HoldItem) {
    setGone((all) => [...all, item.id])
    if (await save(() => onDelete(item.id), words.failed)) setSaid(words.deleted(item.name))
    else setGone((all) => all.filter((one) => one !== item.id))
  }

  return (
    <section data-slot="hold-delete" className={cn(panel, "w-full max-w-[332px] rounded-[24px] p-1.5", className)} {...props}>
      <ul>
        {items.map((item) => (
          <Row key={item.id} item={item} words={words} hold={hold} gone={gone.includes(item.id)} onStart={() => setProblem("")} onDone={() => remove(item)} />
        ))}
      </ul>
      {!left.length && <p className="py-5 text-center text-ink-2 animate-in fade-in delay-200 fill-mode-both">{words.empty}</p>}
      <Problem className={problem ? "px-3 py-2" : ""}>{problem}</Problem>
      <Said>{said}</Said>
    </section>
  )
}

function Row({ item, words, hold, gone, onStart, onDone }: { item: HoldItem; words: HoldDeleteLabels; hold: number; gone: boolean; onStart: () => void; onDone: () => void }) {
  const red = React.useRef<HTMLDivElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  const run = React.useRef({ at: 0, frame: 0, down: false, last: 0 })
  const [down, setDown] = React.useState(false)

  const paint = React.useCallback(() => {
    const { at } = run.current
    /* Out of the bin fast, then slower, so the first press already answers. */
    const width = row.current?.clientWidth ?? 320
    const reach = at <= 0 ? 0 : 20 + (width + 12) * at ** 1.7
    if (red.current) red.current.style.clipPath = `circle(${reach}px at calc(100% - 28px) 50%)`
    if (row.current) row.current.style.transform = at > 0 && !lessMotion() ? `scale(${1 - at * 0.025})` : ""
  }, [])

  const loop = React.useCallback(() => {
    if (run.current.frame) return
    run.current.last = performance.now()
    const tick = (now: number) => {
      const r = run.current
      const dt = Math.max(0, now - r.last)
      r.last = now
      r.at = Math.min(1, Math.max(0, r.at + (r.down ? dt / hold : -dt / 260)))
      paint()
      if (r.at >= 1) {
        r.frame = 0
        r.down = false
        setDown(false)
        return onDone()
      }
      r.frame = r.at > 0 || r.down ? requestAnimationFrame(tick) : 0
    }
    run.current.frame = requestAnimationFrame(tick)
  }, [hold, onDone, paint])
  React.useEffect(() => {
    const r = run.current
    return () => {
      cancelAnimationFrame(r.frame)
      r.frame = 0
    }
  }, [])
  /* It came back, so the red goes. */
  React.useEffect(() => {
    if (gone) return
    run.current.at = 0
    paint()
  }, [gone, paint])

  const press = (on: boolean) => {
    if (gone || run.current.down === on) return
    run.current.down = on
    setDown(on)
    if (on) onStart()
    loop()
  }

  const inside = (over: boolean) => (
    <>
      {item.picture && <img src={item.picture} alt="" draggable={false} className="size-11 shrink-0 rounded-[13px] object-cover" />}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-medium">{item.name}</span>
        <span className={cn("block truncate text-[12px]", over ? "text-white/80" : "text-ink-2")}>{over ? words.keep : item.detail}</span>
      </span>
    </>
  )

  return (
    <li inert={gone} className={cn("grid transition-[grid-template-rows,opacity,filter] duration-[420ms] ease-plain motion-reduce:transition-none", gone && "opacity-0 blur-[6px]")} style={{ gridTemplateRows: gone ? "0fr" : "1fr" }}>
      <div className="min-h-0 overflow-hidden rounded-[18px]">
        <div ref={row} className={cn("relative flex h-14 items-center gap-3 rounded-[18px] ps-1.5 pe-14 transition-colors", !down && "hover:bg-fill/60")}>
          {inside(false)}
          <div ref={red} aria-hidden className="absolute inset-0 flex items-center gap-3 rounded-[18px] bg-danger-fill ps-1.5 pe-14 text-white" style={{ clipPath: "circle(0px at calc(100% - 28px) 50%)" }}>
            {inside(true)}
          </div>
          <button
            type="button"
            aria-label={words.hold(item.name)}
            onPointerDown={(event) => {
              if (event.button) return
              event.currentTarget.setPointerCapture(event.pointerId)
              press(true)
            }}
            onPointerUp={() => press(false)}
            onPointerCancel={() => press(false)}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if (event.key !== " " && event.key !== "Enter") return
              event.preventDefault()
              press(true)
            }}
            onKeyUp={() => press(false)}
            onBlur={() => press(false)}
            className={cn("absolute right-2 flex size-10 touch-none items-center justify-center rounded-full transition-[color,scale] duration-200 ease-spring focus-ring motion-reduce:transition-none", down ? "scale-90 text-white" : "text-ink-3 hover:text-danger-ink")}
          >
            <TrashIcon className="size-[18px]" />
          </button>
        </div>
      </div>
    </li>
  )
}

"use client"

import * as React from "react"

import { isInk } from "@/lib/form-model"
import type { FormWords } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { ParleySegment } from "@/components/parley/ui/segment"
import { answerLine } from "@/components/parley/ui/theme"

/** A typed name, or the moves of the pen as the path of an SVG. */
type ParleySignatureValue = { name?: string; path?: string }

const WIDTH = 600
const HEIGHT = 180
const SCRIPT = "[font-family:'Snell_Roundhand','Segoe_Script','Bradley_Hand',cursive]"
const pen = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const

/* Points closer than this look the same, and a fast mouse makes thousands of them. */
const APART = 3
const MOST = 55_000

type Point = [x: number, y: number]
const round = (n: number) => Math.round(n * 10) / 10

/* A smooth line through the middle of every two points. A tap is a dot. */
function pathOf([first, ...rest]: Point[]) {
  if (!rest.length) return `M${first[0]} ${first[1]}h0.1`
  const turns = rest.slice(0, -1).map(([x, y], n) => `Q${x} ${y} ${round((x + rest[n + 1][0]) / 2)} ${round((y + rest[n + 1][1]) / 2)}`)
  return `M${first[0]} ${first[1]}${turns.join("")}L${rest.at(-1)!.join(" ")}`
}

/** A signature as it looks on paper. A path that is not one draws nothing. */
function ParleySignatureMark({ value, label = "Signature", className }: { value: ParleySignatureValue; label?: string; className?: string }) {
  if (value.name) return <span className={cn("block truncate text-[28px] leading-tight", SCRIPT, className)}>{value.name}</span>
  if (!isInk(value.path)) return null
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={cn("block h-auto w-full max-w-60", className)} {...pen}>
      <path d={value.path} />
    </svg>
  )
}

/** Sign with a mouse, a finger or a pen, or type a name. Typing is the way in for the keyboard, so keep it. */
function ParleySignature({ value, onValueChange, words, labelledBy, describedBy, invalid, required }: { value?: ParleySignatureValue; onValueChange: (value?: ParleySignatureValue) => void; words: FormWords; labelledBy?: string; describedBy?: string; invalid?: boolean; required?: boolean }) {
  const [way, setWay] = React.useState<"draw" | "type">(value?.name ? "type" : "draw")
  /* What the other way holds, so a look at it loses nothing. */
  const [held, setHeld] = React.useState<ParleySignatureValue>()
  const pad = React.useRef<SVGSVGElement>(null)
  const live = React.useRef<SVGPathElement>(null)
  const drawing = React.useRef<{ id: number; points: Point[] }>(undefined)
  const path = value?.path ?? ""

  const place = (event: { clientX: number; clientY: number }): Point => {
    const box = pad.current!.getBoundingClientRect()
    return [round(((event.clientX - box.left) / box.width) * WIDTH), round(((event.clientY - box.top) / box.height) * HEIGHT)]
  }
  function finish(event: React.PointerEvent, keep: boolean) {
    const line = drawing.current
    if (line?.id !== event.pointerId) return
    drawing.current = undefined
    live.current?.setAttribute("d", "")
    if (keep && path.length < MOST) onValueChange({ path: path + pathOf(line!.points) })
  }

  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid max-w-xl gap-3">
      <ParleySegment
        label={words.drawn}
        className="w-fit"
        options={[{ value: "draw", label: words.draw }, { value: "type", label: words.typed }]}
        value={way}
        onValueChange={(next) => {
          setWay(next)
          setHeld(value)
          onValueChange(held)
        }}
      />
      {way === "type" ? (
        <input data-answer aria-label={words.yourName} aria-describedby={describedBy} aria-invalid={invalid || undefined} aria-required={required || undefined} autoComplete="name" maxLength={80} placeholder={words.yourName} value={value?.name ?? ""} onChange={(event) => onValueChange(event.target.value ? { name: event.target.value } : undefined)} className={cn(answerLine, "h-24", value?.name && [SCRIPT, "text-[32px]"])} />
      ) : (
        <>
          <div className={cn("relative overflow-hidden rounded-(--corner) border border-line-field bg-fill text-brand", invalid && "border-(--danger-ink)")}>
            <span aria-hidden className="absolute inset-x-6 bottom-[24%] border-b border-line-field" />
            <svg
              ref={pad}
              role="img"
              aria-label={path ? words.drawn : words.drawHere}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              className="relative block w-full cursor-crosshair touch-none"
              {...pen}
              onPointerDown={(event) => {
                if (drawing.current || event.button) return
                event.currentTarget.setPointerCapture(event.pointerId)
                drawing.current = { id: event.pointerId, points: [place(event)] }
                live.current?.setAttribute("d", pathOf(drawing.current.points))
              }}
              onPointerMove={(event) => {
                const line = drawing.current
                if (line?.id !== event.pointerId) return
                const seen = event.nativeEvent.getCoalescedEvents?.() ?? []
                for (const one of seen.length ? seen : [event]) {
                  const [at, last] = [place(one), line!.points.at(-1)!]
                  if (Math.hypot(at[0] - last[0], at[1] - last[1]) >= APART && path.length + line!.points.length * 26 < MOST) line!.points.push(at)
                }
                /* Straight to the page: a pen moves faster than React draws. */
                live.current?.setAttribute("d", pathOf(line!.points))
              }}
              onPointerUp={(event) => finish(event, true)}
              onPointerCancel={(event) => finish(event, false)}
            >
              <path d={path} />
              <path ref={live} />
            </svg>
          </div>
          <div className="flex gap-1">
            {[
              { label: words.undo, left: path.slice(0, Math.max(0, path.lastIndexOf("M"))) },
              { label: words.clear, left: "" },
            ].map(({ label, left }) => (
              /* It stays there without a drawing, so the focus has a place to be. */
              <button key={label} type="button" aria-disabled={!path || undefined} onClick={() => path && onValueChange(left ? { path: left } : undefined)} className="min-h-10 cursor-pointer rounded-(--corner) px-3 text-[14px] font-medium text-ink-2 hover:bg-hover focus-visible:outline-2 focus-visible:outline-(--focus) aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:bg-transparent">
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export { ParleySignature, ParleySignatureMark, type ParleySignatureValue }

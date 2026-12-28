"use client"

import * as React from "react"

import { mapOf, type FormMapLine } from "@/lib/form-map"
import { nameIn, type FormContent, type FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { FlagIcon } from "@/components/icons/flag"
import { ExpandIcon } from "@/components/icons/expand"
import { ZoomInIcon } from "@/components/icons/zoom-in"
import { ZoomOutIcon } from "@/components/icons/zoom-out"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { kindInfo, ParleyKind } from "@/components/parley/ui/kind"

const CARD = { width: 216, height: 88 }
const GAP = { x: 148, y: 32 }
const EDGE = 28
const SIZES = [0.4, 0.55, 0.7, 0.85, 1, 1.2]

const left = (column: number) => EDGE + column * (CARD.width + GAP.x)
const middle = (row: number) => EDGE + row * (CARD.height + GAP.y) + CARD.height / 2

/* Out of the right side of one part, through its places, into the left side of the next. */
function drawLine({ stops }: FormMapLine) {
  let path = ""
  stops.slice(1).forEach((stop, n) => {
    const from = [left(stops[n].column) + CARD.width, middle(stops[n].row)]
    const to = [left(stop.column), middle(stop.row)]
    const bend = (to[0] - from[0]) / 2
    if (!n) path = `M${from.join(" ")}`
    /* Straight on under the parts of a column that it only passes. */
    else path += `H${from[0]}`
    path += `C${from[0] + bend} ${from[1]} ${to[0] - bend} ${to[1]} ${to.join(" ")}`
  })
  return path
}

/** What a question changes, such as "Changes price" or "Gives a tag". */
function changesOf(content: FormContent, { acts = [] }: FormQuestion) {
  const names = [...new Set(acts.filter((one) => one.does !== "tag").map((one) => (one.about === "score" ? "the points" : (content.variables?.find((variable) => variable.id === one.about)?.name ?? ""))))].filter(Boolean)
  return names.length ? `Changes ${names.join(" and ")}` : "Gives a tag"
}

/**
 * Every question and every ending as cards, with a line for each way someone can
 * take. Drag the empty part to move around. Press a card to open it.
 */
function ParleyMap({ content, selected, onSelect, className }: { content: FormContent; selected?: string; onSelect?: (id: string) => void; className?: string }) {
  const map = React.useMemo(() => mapOf(content), [content])
  const [size, setSize] = React.useState(1)
  const arrow = React.useId()
  const frame = React.useRef<HTMLDivElement>(null)
  const drag = React.useRef<{ id: number; x: number; y: number; left: number; top: number }>(undefined)
  const width = left(map.columns - 1) + CARD.width + EDGE
  const height = middle(Math.max(0, map.rows - 1)) + CARD.height / 2 + EDGE
  const nameOf = (id: string) => {
    const question = content.questions.find((one) => one.id === id)
    return nameIn((question ?? content.endings.find((one) => one.id === id))?.title ?? "", content) || (question ? kindInfo(question.kind).label : "An ending with no words")
  }

  /* The one that is open is brought into view, such as when it was picked somewhere else. */
  React.useEffect(() => {
    if (selected) frame.current?.querySelector(`[data-map-part="${CSS.escape(selected)}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [selected])

  /* All of it at first, as long as the words can be read. */
  React.useLayoutEffect(() => {
    const view = frame.current!
    setSize(Math.max(0.7, Math.min(1, view.clientWidth / width, view.clientHeight / height)))
    // Only when it opens: a new question must not change the size under the hand.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* Keeps the middle where it is while everything around it grows or shrinks. */
  function zoom(next: number) {
    const view = frame.current!
    const [x, y] = [(view.scrollLeft + view.clientWidth / 2) / size, (view.scrollTop + view.clientHeight / 2) / size]
    setSize(next)
    requestAnimationFrame(() => view.scrollTo({ left: x * next - view.clientWidth / 2, top: y * next - view.clientHeight / 2 }))
  }
  function fit() {
    const view = frame.current!
    zoom(Math.max(SIZES[0], Math.min(1, (view.clientWidth - 4) / width, (view.clientHeight - 4) / height)))
  }

  return (
    <div className={cn("relative min-h-0 bg-canvas", className)}>
      <div
        ref={frame}
        className="size-full cursor-grab overflow-auto overscroll-contain active:cursor-grabbing"
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button || (event.target as HTMLElement).closest("button")) return
          const view = event.currentTarget
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop }
          view.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          const from = drag.current
          if (from?.id === event.pointerId) event.currentTarget.scrollTo({ left: from.left - event.clientX + from.x, top: from.top - event.clientY + from.y })
        }}
        onPointerUp={() => (drag.current = undefined)}
        onPointerCancel={() => (drag.current = undefined)}
      >
        <div className="flex min-h-full w-max min-w-full items-center justify-center">
        <div style={{ width: width * size, height: height * size }} className="shrink-0">
          <div style={{ width, height, transform: `scale(${size})` }} className="relative origin-top-left">
            <svg aria-hidden width={width} height={height} className="pointer-events-none absolute inset-0 overflow-visible">
              <defs>
                {["line", "brand"].map((tone) => (
                  <marker key={tone} id={`${arrow}-${tone}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
                    <path d="M1 1l6 3-6 3" className={cn("fill-none [stroke-width:1.5]", tone === "brand" ? "stroke-brand" : "stroke-ink-3")} />
                  </marker>
                ))}
              </defs>
              {map.lines.toSorted((a, b) => Number(a.from === selected || a.to === selected) - Number(b.from === selected || b.to === selected)).map((line) => {
                const on = line.from === selected || line.to === selected
                return <path key={`${line.from} ${line.to}`} d={drawLine(line)} markerEnd={`url(#${arrow}-${on ? "brand" : "line"})`} className={cn("fill-none [stroke-width:1.5]", on ? "stroke-brand [stroke-width:2]" : "stroke-ink-3", line.why.length > 0 && "[stroke-dasharray:5_4]")} />
              })}
            </svg>
            <ol className="contents">
              {map.parts.map((part) => {
                const ways = map.lines.filter((line) => line.from === part.id)
                const question = part.is === "question" ? content.questions[part.number - 1] : undefined
                return (
                  <li key={part.id} className="contents">
                    <button
                      type="button"
                      data-map-part={part.id}
                      aria-pressed={selected === part.id}
                      onClick={() => onSelect?.(part.id)}
                      style={{ left: left(part.column), top: middle(part.row) - CARD.height / 2, width: CARD.width, height: CARD.height }}
                      className={cn("absolute flex cursor-pointer items-center gap-3 rounded-[14px] border border-line-strong bg-surface p-3 text-start shadow-(--elev-card) hover:bg-raised focus-ring aria-pressed:border-brand aria-pressed:ring-1 aria-pressed:ring-brand", part.lost && "border-dashed bg-canvas shadow-none")}
                    >
                      {question ? <ParleyKind kind={question.kind} /> : <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-fill text-ink-2"><FlagIcon play="none" className="size-4" /></span>}
                      <span className="min-w-0 flex-1 leading-snug">
                        <span className={cn("text-[13.5px] font-medium wrap-anywhere", "line-clamp-2")}>
                          {question && `${part.number}. `}
                          {nameOf(part.id)}
                        </span>
                        {(part.lost || !!question?.acts?.length) && <span className="block truncate text-[12.5px] text-ink-2">{part.lost ? "Nobody gets here" : changesOf(content, question!)}</span>}
                      </span>
                      <span className="sr-only">{ways.map((way) => `${way.why.length ? `When ${way.why.join(", or ")}` : "Then"}: ${nameOf(way.to)}.`).join(" ")}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
            {map.lines.filter((line) => line.why.length).map((line) => {
              const [from, to] = line.stops
              return (
                <span
                  key={`${line.from} ${line.to}`}
                  aria-hidden
                  title={line.why.join(", or ")}
                  style={{ left: left(from.column) + CARD.width + GAP.x / 2, top: (middle(from.row) + middle(to.row)) / 2, maxWidth: GAP.x - 28 }}
                  className="absolute -translate-1/2 truncate rounded-[7px] border border-line bg-surface px-1.5 py-0.5 text-[12px] text-ink-2"
                >
                  {line.why.length > 1 ? `${line.why.length} rules` : line.why[0]}
                </span>
              )
            })}
          </div>
        </div>
        </div>
      </div>
      <div role="group" aria-label="Size of the map" className="absolute bottom-3 start-3 flex gap-0.5 rounded-[12px] border border-line bg-surface p-1 shadow-(--elev-card)">
        <ParleyIconButton label="Smaller" aria-disabled={size <= SIZES[0] || undefined} onClick={() => zoom(SIZES.findLast((one) => one < size - 0.01) ?? SIZES[0])}><ZoomOutIcon /></ParleyIconButton>
        <ParleyIconButton label="Bigger" aria-disabled={size >= SIZES.at(-1)! || undefined} onClick={() => zoom(SIZES.find((one) => one > size + 0.01) ?? SIZES.at(-1)!)}><ZoomInIcon /></ParleyIconButton>
        <ParleyIconButton label="Show all of it" onClick={fit}><ExpandIcon /></ParleyIconButton>
      </div>
    </div>
  )
}

export { ParleyMap }

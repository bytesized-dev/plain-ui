"use client"

import * as React from "react"

import { XIcon } from "@/components/icons/x"
import { cn } from "@/lib/utils"

import { clamp, useDrag, useSpring, useWidth } from "@/lib/motion-parts"

/*
 * Job: look at a photo closely and get back to where you were. The small one
 * itself grows. Throw it to the side for the next, pull it down and it goes home
 * to its own place, also when that is a different one by now.
 */

export type ViewerPhoto = { id: string; src: string; alt: string; name?: string }
export type PhotoViewerLabels = { open: (alt: string) => string; close: string; photo: (n: number, of: number) => string }
const LABELS: PhotoViewerLabels = { open: (a) => `Look at ${a}`, close: "Close", photo: (n, of) => `${n} of ${of}` }

type Props = Omit<React.ComponentProps<"section">, "children"> & {
  /** Six fill the wall. */
  photos: ViewerPhoto[]
  labels?: Partial<PhotoViewerLabels>
}

type Seat = { x: number; y: number; w: number; h: number }
const GAP = 6
const TALL = 340

export function PhotoViewer({ photos, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [box, width] = useWidth<HTMLDivElement>(340)
  const [at, setAt] = React.useState<number | null>(null)
  const [shut, setShut] = React.useState(true)
  const cards = React.useRef<(HTMLDivElement | null)[]>([])
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([])
  const shade = React.useRef<HTMLDivElement>(null)
  const now = React.useRef({ at: 0, grow: 0, dx: 0, dy: 0 })

  /* Three columns of two, one tall and one low, and the other way round. */
  const seats: Seat[] = photos.map((_, n) => {
    const w = (width - GAP * 2) / 3
    const col = n % 3
    const row = Math.floor(n / 3)
    const top = [0.58, 0.42, 0.54][col] * (TALL - GAP)
    return { x: col * (w + GAP), y: row ? top + GAP : 0, w, h: row ? TALL - GAP - top : top }
  })

  const paint = () => {
    const { at: mine, grow, dx, dy } = now.current
    const pull = clamp(Math.abs(dy) / 260, 0, 1)
    cards.current.forEach((card, n) => {
      const seat = seats[n]
      if (!card || !seat) return
      const far = n - mine
      const g = n === mine ? grow : 0
      if (n === mine) {
        const k = 1 - pull * 0.3 * g
        const w = seat.w + (width - seat.w) * g
        const h = seat.h + (TALL - seat.h) * g
        const x = seat.x * (1 - g) + dx * g
        const y = seat.y * (1 - g) + dy * g
        card.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x}px, ${y}px) scale(${k});border-radius:${14 + 12 * g}px;z-index:${grow > 0.001 ? 5 : 1}`
      } else {
        /* The one beside it waits next to it, once the first is open. */
        const next = grow > 0.98 && Math.abs(dy) < 1 && Math.abs(far) === 1 && Math.sign(-dx) === far && Math.abs(dx) > 1
        card.style.cssText = next
          ? `width:${width}px;height:${TALL}px;transform:translate(${far * (width + 12) + dx}px, 0);border-radius:26px;z-index:5`
          : `width:${seat.w}px;height:${seat.h}px;transform:translate(${seat.x}px, ${seat.y}px) scale(${1 - grow * 0.06});border-radius:14px;z-index:1;opacity:${1 - grow * (1 - pull * 0.8)}`
      }
    })
    if (shade.current) {
      shade.current.style.opacity = String(grow * clamp(1 - pull * 2.4, 0, 1))
      shade.current.style.transform = `translate(${dx}px, ${dy}px) scale(${1 - pull * 0.3})`
    }
    /* Sideways it is a window that the photos pass behind. */
    const wall = cards.current[0]?.parentElement
    if (wall) wall.style.clipPath = grow > 0.98 && Math.abs(dx) > 1 && Math.abs(dy) < 1 ? "inset(0 round 26px)" : ""
  }
  const grow = useSpring(0, (value) => {
    now.current.grow = Math.max(0, value)
    paint()
  }, { stiffness: 240, damping: 24 })
  const x = useSpring(0, (value) => {
    now.current.dx = value
    paint()
  }, { stiffness: 260, damping: 28 })
  const y = useSpring(0, (value) => {
    now.current.dy = value
    paint()
  }, { stiffness: 260, damping: 26 })

  const open = (n: number) => {
    now.current.at = n
    setAt(n)
    setShut(false)
    grow.to(1)
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("[data-view]")?.focus({ preventScroll: true }))
  }
  const close = () => {
    setShut(true)
    grow.to(0)
    x.to(0)
    y.to(0)
    buttons.current[now.current.at]?.focus({ preventScroll: true })
  }
  /* The next one slides in, and then it is the open one. */
  const step = (by: number, speed = 0) => {
    const next = now.current.at + by
    if (!photos[next]) return x.to(0, speed)
    const left = x.value() + by * (width + 12)
    now.current.at = next
    setAt(next)
    x.set(left)
    x.to(0, speed)
  }

  const way = React.useRef<"x" | "y" | null>(null)
  const drag = useDrag({
    start: () => {
      if (shut) return false
      way.current = null
    },
    move: ({ dx, dy }) => {
      way.current ??= Math.hypot(dx, dy) < 6 ? null : Math.abs(dx) > Math.abs(dy) ? "x" : "y"
      if (way.current === "x") {
        const edge = !photos[now.current.at + (dx < 0 ? 1 : -1)]
        x.set(edge ? dx * 0.25 : dx)
      } else if (way.current === "y") {
        x.set(dx * 0.6)
        y.set(dy < 0 ? dy * 0.3 : dy)
      }
    },
    end: ({ dx, dy, vx, vy }) => {
      if (way.current === "y" && (dy > 90 || vy > 700)) return close()
      y.to(0)
      if (way.current === "x" && (Math.abs(dx) > width * 0.3 || Math.abs(vx) > 500)) return step(dx < 0 ? 1 : -1, clamp(vx, -2500, 2500))
      x.to(0, way.current ? clamp(vx, -1500, 1500) : 0)
    },
  })

  return (
    <section data-slot="photo-viewer" className={cn("w-full max-w-[340px]", className)} {...props}>
      <div ref={box} className="relative" style={{ height: TALL }}>
        {photos.map((photo, n) => (
          <div key={photo.id} ref={(node) => void (cards.current[n] = node)} className="absolute top-0 left-0 overflow-hidden bg-fill shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)] will-change-transform">
            <button ref={(node) => void (buttons.current[n] = node)} type="button" inert={!shut} aria-label={words.open(photo.alt)} onClick={() => open(n)} className="group block size-full outline-none">
              <img src={photo.src} alt="" draggable={false} className={cn("size-full object-cover transition-[scale] duration-500 ease-plain motion-reduce:transition-none", shut && "group-hover:scale-[1.06]")} />
              <span className="absolute inset-0 rounded-[inherit] group-focus-visible:shadow-[inset_0_0_0_3px_var(--brand)]" />
            </button>
          </div>
        ))}
        {at !== null && (
          <div
            {...drag}
            data-view
            role="dialog"
            aria-label={photos[at].alt}
            aria-describedby={undefined}
            tabIndex={-1}
            inert={shut}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation()
                close()
              } else if (event.key === "ArrowRight") step(1)
              else if (event.key === "ArrowLeft") step(-1)
              else return
              event.preventDefault()
            }}
            className={cn("absolute inset-0 z-10 touch-none rounded-[26px] outline-none", !shut && "cursor-grab active:cursor-grabbing")}
          >
            <div ref={shade} className="absolute inset-0 text-white" style={{ opacity: 0 }}>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-24 rounded-b-[26px] bg-linear-to-t from-black/55 to-transparent" />
              <div className="absolute inset-x-5 bottom-4 flex items-end justify-between text-[13px]">
                <span className="text-[15px] font-medium">{photos[at].name ?? photos[at].alt}</span>
                <span aria-label={words.photo(at + 1, photos.length)} role="img" className="flex gap-1 pb-1.5">
                  {photos.map((photo, n) => (
                    <span key={photo.id} className={cn("h-1.5 rounded-full bg-white transition-[width,opacity] duration-300 ease-spring motion-reduce:transition-none", n === at ? "w-4" : "w-1.5 opacity-45")} />
                  ))}
                </span>
              </div>
              <button type="button" aria-label={words.close} onPointerDown={(event) => event.stopPropagation()} onClick={close} className="absolute top-3.5 right-3.5 flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-xl focus-ring">
                <XIcon className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

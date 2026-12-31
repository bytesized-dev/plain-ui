"use client"

import * as React from "react"

import { attempt, initials, type SaveAnswer } from "@/lib/block-utils"
import { lessMotion } from "@/lib/less-motion"
import { cn } from "@/lib/utils"

/* What the animated components share: a surface, digits that roll, words that cross over, a spring, a drag and a save that can fail. */

/** The surface of a part that is a card. A pill, a photo or a row has its own. */
export const panel =
  "border border-line bg-surface text-[13px] text-ink shadow-[0_1px_2px_rgb(0_0_0/0.05),0_16px_32px_-16px_rgb(0_0_0/0.14)] dark:border-transparent dark:bg-[color-mix(in_srgb,var(--fill),var(--surface)_35%)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_16px_32px_-12px_rgb(0_0_0/0.6)]"

export type Person = { id: string; name: string; /** Their picture. Their letters show when there is none, or when it does not load. */ src?: string }

/** Someone's picture, or their letters on a quiet grey. */
export function Face({ person, size = 32, className, style, ...props }: Omit<React.ComponentProps<"span">, "children"> & { person: Pick<Person, "name" | "src">; size?: number }) {
  const [broken, setBroken] = React.useState<string>()
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--surface),var(--ink)_14%)] font-medium text-ink-2 select-none", className)}
      style={{ width: size, height: size, fontSize: size * 0.34, ...style }}
      {...props}
    >
      {person.src && person.src !== broken ? (
        <img
          /* A picture that failed before React was there has no error left to hear. */
          ref={(node) => {
            if (node?.complete && !node.naturalWidth) setBroken(person.src)
          }}
          src={person.src}
          alt=""
          draggable={false}
          onError={() => setBroken(person.src)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden>{initials(person.name)}</span>
      )}
    </span>
  )
}

const DIGITS = Array.from({ length: 10 }, (_, n) => n)

/**
 * A number whose digits roll to the new value. `live` turns the rolling off, for
 * a number that follows a hand: rolling digits show a wrong one on their way.
 */
export function Roll({ children, live, className }: { children: string; live?: boolean; className?: string }) {
  const chars = [...children]
  return (
    <span className={cn("inline-flex leading-none tabular-nums", className)}>
      <span className="sr-only">{children}</span>
      {/* Safari can leave the mask out while a number is under the edge of the window, so the overflow cuts the digits too. */}
      <span aria-hidden className="inline-flex overflow-hidden [mask-image:linear-gradient(transparent,#000_16%,#000_84%,transparent)] py-[0.14em]">
        {chars.map((char, n) => {
          /* Counted from the end, so the cents stay the cents when a digit comes in front. */
          const key = chars.length - n
          if (!/\d/.test(char)) return <span key={`${key}${char}`}>{char === " " ? "\u00a0" : char}</span>
          return (
            <span key={key} className="relative inline-block animate-in fade-in duration-300 motion-reduce:animate-none">
              <span className="invisible">0</span>
              <span className={cn("absolute inset-x-0 top-[-0.2em] flex flex-col text-center will-change-transform", !live && "transition-transform duration-[520ms] ease-[linear(0,0.12,0.36,0.6,0.78,0.9,0.97,1.01,1.02,1.018,1.01,1.004,1)] motion-reduce:transition-none")} style={{ transform: `translateY(${-Number(char) * 10}%)`, transitionDelay: live ? undefined : `${Math.min(n, 6) * 18}ms` }}>
                {DIGITS.map((d) => (
                  <span key={d} className="h-[1.4em] leading-[1.4]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}

/**
 * What it holds crosses over in place when `id` changes, and its width follows.
 * The old part leaves up with a little blur, and the new one comes from below.
 */
export function Swap({ id, children, className, from = 6 }: { id: string | number; children: React.ReactNode; className?: string; from?: number }) {
  const [now, setNow] = React.useState({ id, children })
  const [gone, setGone] = React.useState<{ id: string | number; children: React.ReactNode } | null>(null)
  if (now.id !== id) {
    setGone(now)
    setNow({ id, children })
  }
  const box = React.useRef<HTMLSpanElement>(null)
  const inner = React.useRef<HTMLSpanElement>(null)
  const old = React.useRef<HTMLSpanElement>(null)
  const first = React.useRef(true)

  React.useLayoutEffect(() => {
    const node = inner.current
    if (!node) return
    const fit = () => box.current && (box.current.style.width = `${node.offsetWidth}px`)
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(node)
    return () => watch.disconnect()
  }, [id])
  React.useLayoutEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    play(inner.current, [{ opacity: 0, filter: "blur(4px)", transform: `translateY(${from}px)` }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 320, delay: 40, fill: "backwards" })
    const leave = play(old.current, [{ opacity: 1, filter: "blur(0)", transform: "none" }, { opacity: 0, filter: "blur(4px)", transform: `translateY(${-from}px)` }], { duration: 200, fill: "forwards" })
    if (leave) leave.onfinish = () => setGone(null)
    else setGone(null)
  }, [id, from])

  return (
    <span ref={box} className={cn("relative inline-flex transition-[width] duration-[360ms] ease-plain motion-reduce:transition-none", className)}>
      <span ref={inner} className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
        {children}
      </span>
      {gone && gone.id !== id && (
        <span ref={old} aria-hidden inert className="pointer-events-none absolute inset-y-0 left-0 inline-flex items-center gap-1.5 whitespace-nowrap">
          {gone.children}
        </span>
      )}
    </span>
  )
}

/** Why it did not work. Always on the page, so a screen reader hears it arrive. */
export function Problem({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <p role="status" className={cn("text-[12px] text-danger-ink", children && "animate-in fade-in slide-in-from-top-1 motion-reduce:animate-none", className)}>
      {children}
    </p>
  )
}

/** Read out, and never seen. */
export function Said({ children }: { children?: React.ReactNode }) {
  return (
    <p role="status" className="sr-only">
      {children}
    </p>
  )
}

/** A callback that may be slow or fail. `busy` while it runs, and `problem` says why it did not work. */
export function useSave() {
  const [busy, setBusy] = React.useState(false)
  const [problem, setProblem] = React.useState("")
  const running = React.useRef(false)
  const save = React.useCallback(async (run: (() => SaveAnswer | Promise<SaveAnswer>) | undefined, fallback: string) => {
    if (running.current) return false
    running.current = true
    setBusy(true)
    setProblem("")
    const answer = await attempt(() => run?.(), fallback)
    running.current = false
    setBusy(false)
    if (!answer.ok) setProblem(answer.message)
    return answer.ok
  }, [])
  return { busy, problem, setProblem, save }
}

/** Timers that stop with the part. */
export function useTimers() {
  const all = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  React.useEffect(() => {
    const timers = all.current
    return () => {
      timers.forEach(clearTimeout)
      timers.clear()
    }
  }, [])
  return React.useMemo(
    () => ({
      after(ms: number, run: () => void) {
        const timer = setTimeout(() => {
          all.current.delete(timer)
          run()
        }, ms)
        all.current.add(timer)
        return timer
      },
      wait: (ms: number) => new Promise<void>((done) => all.current.add(setTimeout(done, ms))),
      clear() {
        all.current.forEach(clearTimeout)
        all.current.clear()
      },
    }),
    []
  )
}

export type Spring = {
  /** Where it is now. */
  value: () => number
  /** Where it is going. It keeps the speed it has, unless one is given. */
  to: (target: number, speed?: number) => void
  /** Puts it there at once, for a hand that holds it. */
  set: (value: number) => void
}

/**
 * One number on a spring, for things with weight. `draw` gets every frame and
 * writes to the page itself, so React does not render 60 times a second. The
 * loop stops when the number is at rest.
 */
export function useSpring(initial: number, draw: (value: number, speed: number) => void, { stiffness = 220, damping = 24 } = {}): Spring {
  const state = React.useRef({ value: initial, speed: 0, target: initial, frame: 0 })
  const paint = React.useRef(draw)
  React.useLayoutEffect(() => {
    paint.current = draw
    paint.current(state.current.value, state.current.speed)
  })
  const run = React.useCallback(() => {
    const now = state.current
    if (now.frame) return
    let last = performance.now()
    const tick = (stamp: number) => {
      let left = Math.min(0.05, Math.max(0, stamp - last) / 1000)
      last = stamp
      for (; left > 0; left -= 1 / 240) {
        const step = Math.min(left, 1 / 240)
        now.speed += ((now.target - now.value) * stiffness - now.speed * damping) * step
        now.value += now.speed * step
      }
      const rest = Math.abs(now.target - now.value) < 0.01 && Math.abs(now.speed) < 0.05
      if (rest) {
        now.value = now.target
        now.speed = 0
      }
      paint.current(now.value, now.speed)
      now.frame = rest ? 0 : requestAnimationFrame(tick)
    }
    now.frame = requestAnimationFrame(tick)
  }, [stiffness, damping])
  React.useEffect(() => {
    const now = state.current
    if (now.value !== now.target) run()
    return () => {
      cancelAnimationFrame(now.frame)
      now.frame = 0
    }
  }, [run])
  return React.useMemo(
    () => ({
      value: () => state.current.value,
      to(target, speed) {
        const now = state.current
        now.target = target
        if (speed !== undefined) now.speed = speed
        if (lessMotion()) {
          now.value = target
          now.speed = 0
          return paint.current(target, 0)
        }
        run()
      },
      set(value) {
        const now = state.current
        cancelAnimationFrame(now.frame)
        now.frame = 0
        now.value = now.target = value
        now.speed = 0
        paint.current(value, 0)
      },
    }),
    [run]
  )
}

export type Drag = { x: number; y: number; dx: number; dy: number; vx: number; vy: number; box: DOMRect }

/** A drag by mouse or finger. `x` and `y` are inside the element that was pressed, `dx` and `dy` how far it went. */
export function useDrag({ start, move, end }: { start?: (drag: Drag, event: React.PointerEvent) => boolean | void; move?: (drag: Drag) => void; end?: (drag: Drag) => void }) {
  const hold = React.useRef<{ id: number; sx: number; sy: number; x: number; y: number; at: number; vx: number; vy: number; box: DOMRect }>(null)
  const read = (event: React.PointerEvent): Drag => {
    const h = hold.current!
    return { x: event.clientX - h.box.left, y: event.clientY - h.box.top, dx: event.clientX - h.sx, dy: event.clientY - h.sy, vx: h.vx, vy: h.vy, box: h.box }
  }
  const done = (event: React.PointerEvent) => {
    if (hold.current?.id !== event.pointerId) return
    const drag = read(event)
    if (performance.now() - hold.current.at > 80) drag.vx = drag.vy = 0
    hold.current = null
    end?.(drag)
  }
  return {
    onPointerDown(event: React.PointerEvent) {
      if (event.button || hold.current) return
      const box = event.currentTarget.getBoundingClientRect()
      hold.current = { id: event.pointerId, sx: event.clientX, sy: event.clientY, x: event.clientX, y: event.clientY, at: performance.now(), vx: 0, vy: 0, box }
      if (start?.(read(event), event) === false) {
        hold.current = null
        return
      }
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove(event: React.PointerEvent) {
      const h = hold.current
      if (h?.id !== event.pointerId) return
      const now = performance.now()
      const seconds = Math.max(0.008, (now - h.at) / 1000)
      h.vx = (event.clientX - h.x) / seconds
      h.vy = (event.clientY - h.y) / seconds
      h.x = event.clientX
      h.y = event.clientY
      h.at = now
      move?.(read(event))
    },
    onPointerUp: done,
    onPointerCancel: done,
  }
}

/** The width of an element, for drawings that are measured in pixels. */
export function useWidth<T extends HTMLElement>(start = 326) {
  const ref = React.useRef<T>(null)
  const [width, setWidth] = React.useState(start)
  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const read = () => node.clientWidth && setWidth(node.clientWidth)
    read()
    const watch = new ResizeObserver(read)
    watch.observe(node)
    return () => watch.disconnect()
  }, [])
  return [ref, width] as const
}

/** `element.animate`, which does nothing when someone asked for less motion. */
export function play(node: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) {
  if (!node || lessMotion()) return undefined
  return node.animate(frames, { easing: "cubic-bezier(0.22, 1, 0.36, 1)", ...options })
}

export const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/**
 * Rows that change places glide there. Give every row `data-flip` with its key,
 * and `order` with what the order is now.
 */
export function useFlip<T extends HTMLElement>(order: string) {
  const list = React.useRef<T>(null)
  const seats = React.useRef(new Map<string, number>())
  React.useLayoutEffect(() => {
    const next = new Map<string, number>()
    list.current?.querySelectorAll<HTMLElement>("[data-flip]").forEach((row) => {
      const key = row.dataset.flip!
      next.set(key, row.offsetTop)
      const was = seats.current.get(key)
      if (was === undefined || was === row.offsetTop) return
      const gap = was - row.offsetTop
      /* The one that climbs passes in front, a little larger. */
      const up = gap > 0
      row.style.zIndex = up ? "2" : "1"
      const run = play(row, [{ transform: `translateY(${gap}px)` }, { transform: `translateY(${gap * 0.4}px) scale(${up ? 1.03 : 0.98})`, offset: 0.35 }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(0.3, 1.1, 0.4, 1)" })
      if (run) run.onfinish = () => (row.style.zIndex = "")
    })
    seats.current = next
  }, [order])
  return list
}

"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import { clamp, useDrag, useSpring, useWidth } from "@/lib/motion-parts"

/*
 * Job: show what an edit did to a picture. The edge between the two is a string:
 * it bends behind a hand that moves fast, and swings straight when it stops.
 */

type Props = Omit<React.ComponentProps<"figure">, "children"> & {
  before: string
  after: string
  alt: string
  beforeLabel?: string
  afterLabel?: string
  label?: string
  defaultValue?: number
}

export function ComparePhotos({ before, after, alt, beforeLabel = "Before", afterLabel = "After", label = "Compare", defaultValue = 50, className, style, ...props }: Props) {
  const [box, width] = useWidth<HTMLElement>(300)
  const [height, setHeight] = React.useState(360)
  const [value, setValue] = React.useState(defaultValue)
  const [held, setHeld] = React.useState(false)
  const clip = React.useRef<HTMLDivElement>(null)
  const edge = React.useRef<SVGPathElement>(null)
  const knob = React.useRef<HTMLDivElement>(null)
  const y = React.useRef(0.62)
  React.useLayoutEffect(() => {
    if (box.current) setHeight(box.current.clientHeight)
  }, [box, width])

  /* The hand holds the string in one place. Its ends come after. */
   
  const at = useSpring(defaultValue, () => draw(), { stiffness: 300, damping: 30 })
   
  const ends = useSpring(defaultValue, () => draw(), { stiffness: 210, damping: 11 })

  function draw() {
    const x = (at.value() / 100) * width
    const end = clamp((ends.value() / 100) * width, -40, width + 40)
    const mid = y.current * height
    const curve = `C ${end} ${mid * 0.5}, ${x} ${mid * 0.55}, ${x} ${mid} C ${x} ${mid + (height - mid) * 0.45}, ${end} ${mid + (height - mid) * 0.5}, ${end} ${height}`
    edge.current?.setAttribute("d", `M ${end} 0 ${curve}`)
    if (clip.current) clip.current.style.clipPath = `path("M -50 0 L ${end} 0 ${curve} L -50 ${height} Z")`
    if (knob.current) knob.current.style.transform = `translate(${x - 20}px, ${mid - 20}px)`
  }
  React.useLayoutEffect(draw)

  const go = (next: number, speed?: number) => {
    const to = clamp(next, 0, 100)
    setValue(Math.round(to))
    at.to(to, speed)
    ends.to(to)
  }
  const follow = (x: number, down: number) => {
    y.current = clamp(down / height, 0.1, 0.9)
    const next = clamp((x / width) * 100, 0, 100)
    at.set(next)
    ends.to(next)
    setValue(Math.round(next))
  }
  const drag = useDrag({
    start: ({ x, y: down }) => {
      setHeld(true)
      y.current = clamp(down / height, 0.1, 0.9)
      go((x / width) * 100)
    },
    move: ({ x, y: down }) => follow(x, down),
    end: ({ vx }) => {
      setHeld(false)
      const speed = (vx / width) * 100
      if (Math.abs(speed) > 90) go(clamp(at.value() + speed * 0.12, 8, 92), clamp(speed, -400, 400))
    },
  })

  const tag = "pointer-events-none absolute bottom-3 rounded-full bg-black/45 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur-md transition-[opacity,translate] duration-200"
  return (
    <figure
      ref={box}
      data-slot="compare-photos"
      {...drag}
      className={cn("relative aspect-[5/6] w-full max-w-[300px] cursor-ew-resize touch-pan-y overflow-hidden rounded-[24px] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.5)] select-none", className)}
      style={style}
      {...props}
    >
      <img src={after} alt={alt} draggable={false} className="absolute inset-0 size-full object-cover" />
      <div ref={clip} className="absolute inset-0">
        <img src={before} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      </div>
      <span className={cn(tag, "left-3", value < 26 && "-translate-x-2 opacity-0")}>{beforeLabel}</span>
      <span className={cn(tag, "right-3", value > 74 && "translate-x-2 opacity-0")}>{afterLabel}</span>
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <path ref={edge} fill="none" strokeWidth={2} className="stroke-white" />
      </svg>
      <div
        ref={knob}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value}% ${beforeLabel}`}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 20 : 5
          const next = { ArrowLeft: value - step, ArrowDown: value - step, ArrowRight: value + step, ArrowUp: value + step, Home: 0, End: 100 }[event.key]
          if (next === undefined) return
          event.preventDefault()
          go(next)
        }}
        className="absolute top-0 left-0 size-10 rounded-full focus-ring"
      >
        <span className={cn("absolute inset-0 flex items-center justify-center rounded-full bg-white text-black shadow-[0_4px_14px_rgb(0_0_0/0.35)] transition-[scale] duration-300 ease-spring motion-reduce:transition-none", held && "scale-[0.82]")}>
          <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.5 6 3.5 10l4 4M12.5 6l4 4-4 4" />
          </svg>
        </span>
      </div>
    </figure>
  )
}

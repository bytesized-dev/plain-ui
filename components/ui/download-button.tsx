"use client"

import * as React from "react"

import { ArrowDownIcon } from "@/components/icons/arrow-down"
import { FileTextIcon } from "@/components/icons/file-text"
import { XIcon } from "@/components/icons/x"
import { cn } from "@/lib/utils"

import { clamp, play, Problem, Roll, Said, Swap, useSpring } from "@/lib/motion-parts"

/*
 * Job: fetch a file and know when it is there. The button fills up as the file
 * comes in, and its surface moves like water. When it is full, the button is the
 * file, ready to open.
 */

export type DownloadButtonLabels = { get: string; stop: string; open: string; coming: string; failed: string }
const LABELS: DownloadButtonLabels = { get: "Download", stop: "Stop", open: "Open", coming: "Downloading", failed: "The download stopped. Try again." }

type Props = Omit<React.ComponentProps<"div">, "children"> & {
  name: string
  size: string
  /** Fetches the file. Say how far it is, from 0 to 1, and stop when the signal says so. */
  onDownload: (report: (part: number) => void, signal: AbortSignal) => Promise<void | { error: string }>
  onOpen?: () => void
  labels?: Partial<DownloadButtonLabels>
}

const WIDE = 272
const TALL = 60

export function DownloadButton({ name, size, onDownload, onOpen, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [state, setState] = React.useState<"rest" | "coming" | "here">("rest")
  const [part, setPart] = React.useState(0)
  const [problem, setProblem] = React.useState("")
  const stop = React.useRef<AbortController>(null)
  const water = React.useRef<SVGPathElement>(null)
  const button = React.useRef<HTMLButtonElement>(null)

  /* The edge of the water bends with its speed. */
  const level = useSpring(
    0,
    (value, speed) => {
      const x = value * (WIDE + 16) - 8
      const bend = clamp(speed * 26, -22, 22)
      water.current?.setAttribute("d", `M-20 0H${x - bend * 0.4}C${x + bend} ${TALL * 0.3} ${x - bend} ${TALL * 0.66} ${x + bend * 0.7} ${TALL}H-20Z`)
    },
    { stiffness: 70, damping: 9 }
  )

  async function start() {
    const job = (stop.current = new AbortController())
    setState("coming")
    setPart(0)
    setProblem("")
    const fail = (why: string) => {
      if (job.signal.aborted) return
      job.abort()
      setProblem(why)
      setState("rest")
      level.to(0)
    }
    try {
      const answer = await onDownload((now) => {
        if (job.signal.aborted) return
        setPart(clamp(now, 0, 1))
        level.to(clamp(now, 0, 1))
      }, job.signal)
      if (job.signal.aborted) return
      if (answer?.error) return fail(answer.error)
      level.to(1)
      setPart(1)
      setState("here")
      play(button.current, [{ transform: "none" }, { transform: "scale(1.05, 0.95)", offset: 0.3 }, { transform: "scale(0.985, 1.025)", offset: 0.6 }, { transform: "none" }], { duration: 480, delay: 120, easing: "ease-out" })
    } catch (error) {
      fail(error instanceof Error && error.message ? error.message : words.failed)
    }
  }
  function cancel() {
    stop.current?.abort()
    setState("rest")
    level.to(0)
  }

  return (
    <div data-slot="download-button" className={cn("flex w-full flex-col items-center gap-2.5", className)} {...props}>
      <div className="relative transition-[width] duration-[480ms] ease-spring motion-reduce:transition-none" style={{ width: state === "rest" ? 168 : WIDE, height: TALL }}>
        <button
          ref={button}
          type="button"
          onClick={() => (state === "rest" ? void start() : state === "here" ? onOpen?.() : undefined)}
          aria-disabled={state === "coming" || undefined}
          className="absolute inset-0 overflow-hidden rounded-full bg-ink text-page shadow-[0_16px_32px_-16px_rgb(0_0_0/0.5)] transition-[scale] duration-200 ease-spring select-none focus-ring active:not-aria-disabled:scale-[0.97]"
        >
          <svg aria-hidden className="absolute inset-0 transition-opacity duration-300" width={WIDE} height={TALL} style={{ opacity: state === "rest" ? 0 : 1 }}>
            <path ref={water} fill="var(--brand)" />
          </svg>
          <span className={cn("absolute inset-0 flex items-center gap-2.5 text-[16px] font-medium transition-[color,padding] duration-300", state === "rest" ? "justify-center" : "ps-5", state === "here" && "text-brand-ink")}>
            <Swap id={state} from={10}>
              {state === "rest" ? (
                <>
                  <ArrowDownIcon className="size-5" />
                  {words.get}
                </>
              ) : (
                <span className="flex items-center gap-3 text-start">
                  <FileTextIcon play="mount" className="size-6" />
                  <span className={cn("flex flex-col", state === "here" ? "w-[190px]" : "w-[112px]", "leading-[1.25]")}>
                    <span className="truncate text-[14px] font-medium">{name}</span>
                    <span className="text-[12px] opacity-70">{state === "here" ? words.open : size}</span>
                  </span>
                </span>
              )}
            </Swap>
          </span>
          {state === "coming" && (
            <span className="absolute inset-y-0 right-14 flex items-center text-[14px] font-semibold animate-in fade-in duration-300">
              <Roll>{String(Math.round(part * 100))}</Roll>%
            </span>
          )}
        </button>
        {state === "coming" && (
          <button type="button" aria-label={words.stop} onClick={cancel} className="absolute top-1/2 right-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-page/12 text-page animate-in fade-in zoom-in-75 duration-300 focus-ring">
            <XIcon className="size-4" />
          </button>
        )}
      </div>
      <Problem>{problem}</Problem>
      <Said>{state === "coming" ? words.coming : state === "here" ? `${name}. ${words.open}` : ""}</Said>
    </div>
  )
}

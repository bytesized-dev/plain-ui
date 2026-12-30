"use client"

import * as React from "react"

import { CheckIcon } from "@/components/icons/check"
import { type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { play, Problem, Said, useSave } from "@/lib/motion-parts"

/*
 * Job: type the code from an email or an app. Each number drops into its place.
 * The last one sends it by itself. When it is right, the places run together
 * into one and carry the tick.
 */

export type VerifyCodeLabels = { field: string; again: string; sent: string; done: string; failed: string }
const LABELS: VerifyCodeLabels = { field: "Code", again: "Send a new code", sent: "A new code is on its way", done: "You are in", failed: "That code is not right." }

type Props = Omit<React.ComponentProps<"div">, "children"> & {
  digits?: number
  onVerify: (code: string) => SaveAnswer | Promise<SaveAnswer>
  onResend?: () => SaveAnswer | Promise<SaveAnswer>
  labels?: Partial<VerifyCodeLabels>
}

const BOX = 46
const GAP = 7

export function VerifyCode({ digits = 6, onVerify, onResend, labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [code, setCode] = React.useState("")
  const [focus, setFocus] = React.useState(false)
  const [state, setState] = React.useState<"open" | "checking" | "done">("open")
  const [sent, setSent] = React.useState(false)
  const { problem, save, setProblem } = useSave()
  const field = React.useRef<HTMLInputElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  const boxes = React.useRef<(HTMLSpanElement | null)[]>([])
  const half = digits % 2 ? 0 : digits / 2
  const middle = half ? 12 : 0
  const wide = digits * BOX + (digits - 1) * GAP + middle
  const left = (n: number) => n * (BOX + GAP) + (half && n >= half ? middle : 0)

  async function check(value: string) {
    setState("checking")
    /* A wave goes over the boxes while it waits. */
    const waves = boxes.current.map((box, n) => play(box, [{ transform: "none" }, { transform: "translateY(-7px)", offset: 0.2 }, { transform: "none", offset: 0.4 }, { transform: "none" }], { duration: 1000, delay: n * 70, iterations: Infinity, easing: "ease-in-out" }))
    const ok = await save(() => onVerify(value), words.failed)
    waves.forEach((wave) => wave?.cancel())
    if (ok) return setState("done")
    setState("open")
    play(row.current, [0, -9, 8, -6, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, easing: "ease-out" })
    boxes.current.forEach((box, n) => play(box?.firstElementChild, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(14px)" }], { duration: 200, delay: 260 + (digits - n) * 24, fill: "backwards" }))
    setTimeout(() => {
      setCode("")
      field.current?.focus()
    }, 420 + digits * 12)
  }
  function type(value: string) {
    if (state !== "open") return
    const next = value.replace(/\D/g, "").slice(0, digits)
    const was = code.length
    setCode(next)
    setProblem("")
    setSent(false)
    requestAnimationFrame(() => {
      for (let n = was; n < next.length; n++) play(boxes.current[n]?.firstElementChild, [{ opacity: 0, transform: "translateY(-18px) scale(1.25)", filter: "blur(3px)" }, { opacity: 1, transform: "translateY(2px) scale(0.96)", filter: "blur(0)", offset: 0.65 }, { opacity: 1, transform: "none" }], { duration: 320, delay: (n - was) * 45, fill: "backwards" })
    })
    if (next.length === digits) void check(next)
  }
  async function resend() {
    if (await save(onResend, words.failed)) setSent(true)
    field.current?.focus()
  }

  const done = state === "done"
  return (
    <div data-slot="verify-code" className={cn("flex w-full flex-col items-center text-[13px]", className)} {...props}>
      <div ref={row} className="relative" style={{ width: wide, height: 60, maxWidth: "100%" }} onPointerDown={(event) => (event.preventDefault(), field.current?.focus())}>
        {Array.from({ length: digits }, (_, n) => {
          const on = focus && state === "open" && n === Math.min(code.length, digits - 1)
          return (
            <span
              key={n}
              ref={(node) => void (boxes.current[n] = node)}
              className={cn(
                "absolute top-0 flex h-[60px] items-center justify-center overflow-hidden text-[26px] font-semibold tabular-nums transition-[left,border-radius,background-color,box-shadow,opacity] ease-spring motion-reduce:transition-none",
                done ? "bg-ok duration-[520ms]" : "rounded-[16px] bg-surface shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/0.05)] duration-200 dark:bg-fill dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
                on && "shadow-[0_0_0_2px_var(--brand)] dark:shadow-[0_0_0_2px_var(--brand)]",
                problem && !done && "shadow-[0_0_0_1.5px_var(--danger)] dark:shadow-[0_0_0_1.5px_var(--danger)]"
              )}
              style={{ width: done ? 60 : BOX, left: done ? wide / 2 - 30 : left(n), borderRadius: done ? 30 : undefined, transitionDelay: done ? `${Math.abs(n - (digits - 1) / 2) * 24}ms` : undefined }}
            >
              <span className={cn("transition-opacity duration-150", done && "opacity-0")}>{code[n] ?? ""}</span>
              {on && !code[n] && <span aria-hidden className="absolute h-7 w-0.5 rounded-full bg-brand motion-safe:animate-pulse" />}
            </span>
          )
        })}
        {done && (
          <span className="absolute inset-0 flex items-center justify-center text-white animate-in fade-in zoom-in-50 delay-300 duration-300 fill-mode-both motion-reduce:animate-none dark:text-black">
            <CheckIcon play="mount" className="size-7" />
          </span>
        )}
        <input
          ref={field}
          aria-label={words.field}
          aria-invalid={Boolean(problem) || undefined}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          disabled={done}
          readOnly={state === "checking"}
          onChange={(event) => type(event.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          className="absolute inset-0 size-full cursor-text opacity-0"
        />
      </div>
      <div className="mt-4 flex h-7 items-center">
        {problem ? (
          <Problem>{problem}</Problem>
        ) : done ? (
          <p className="text-[15px] font-medium animate-in fade-in slide-in-from-bottom-2 delay-300 duration-300 fill-mode-both motion-reduce:animate-none">{words.done}</p>
        ) : sent ? (
          <p className="text-ink-2 animate-in fade-in duration-300">{words.sent}</p>
        ) : (
          onResend && (
            <button type="button" onClick={resend} disabled={state === "checking"} className="rounded-full px-2 py-1 text-ink-2 transition-colors hover:text-ink focus-ring disabled:opacity-50">
              {words.again}
            </button>
          )
        )}
      </div>
      <Said>{done ? words.done : sent ? words.sent : ""}</Said>
    </div>
  )
}

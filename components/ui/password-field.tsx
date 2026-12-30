"use client"

import * as React from "react"

import { CheckIcon } from "@/components/icons/check"
import { EyeIcon } from "@/components/icons/eye"
import { EyeOffIcon } from "@/components/icons/eye-off"
import { RefreshCwIcon } from "@/components/icons/refresh-cw"
import { lessMotion } from "@/lib/less-motion"
import { cn } from "@/lib/utils"

import { Said, Swap } from "@/lib/motion-parts"

/*
 * Job: choose a password that holds. The line under the field grows from a few
 * loose beads into one solid bar. Suggest writes a strong one that settles
 * letter by letter.
 */

export type PasswordRule = { id: string; name: string; test: (value: string) => boolean }
export type PasswordFieldLabels = { label: string; show: string; hide: string; suggest: string; levels: [string, string, string, string, string] }

const LABELS: PasswordFieldLabels = { label: "New password", show: "Show password", hide: "Hide password", suggest: "Suggest a password", levels: ["12 characters or more", "Too easy", "Getting there", "Good", "Strong"] }
const RULES: PasswordRule[] = [
  { id: "long", name: "12+", test: (v) => v.length >= 12 },
  { id: "case", name: "Aa", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: "number", name: "123", test: (v) => /\d/.test(v) },
  { id: "sign", name: "#!?", test: (v) => /[^\w\s]|_/.test(v) },
]

type Props = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  onChange?: (value: string, strong: boolean) => void
  rules?: PasswordRule[]
  name?: string
  labels?: Partial<PasswordFieldLabels>
}

const SIGNS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789#!?*-"
const letter = () => SIGNS[crypto.getRandomValues(new Uint32Array(1))[0] % SIGNS.length]

export function PasswordField({ onChange, rules = RULES, name = "new-password", labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [value, setValue] = React.useState("")
  const [shown, setShown] = React.useState(false)
  const [mess, setMess] = React.useState<string | null>(null)
  const frame = React.useRef(0)
  const field = React.useRef<HTMLInputElement>(null)
  const id = React.useId()
  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      setMess(null)
    },
    []
  )

  const met = rules.map((rule) => rule.test(value))
  const score = value ? Math.max(1, Math.round((met.filter(Boolean).length / rules.length) * 4)) : 0
  const tone = ["var(--ink-3)", "var(--danger)", "var(--warn)", "var(--brand)", "var(--ok)"][score]

  const set = (next: string) => {
    setValue(next)
    onChange?.(next, rules.every((rule) => rule.test(next)))
  }

  /* Letters tumble and stop one after another, from the left. */
  function settle(text: string, first = 0) {
    cancelAnimationFrame(frame.current)
    if (lessMotion()) return setMess(null)
    const start = performance.now()
    let last = 0
    const tick = (stamp: number) => {
      const done = first + Math.floor(Math.max(0, stamp - start) / 26)
      if (done >= text.length) return setMess(null)
      if (stamp - last > 36) {
        last = stamp
        setMess(text.slice(0, done) + Array.from({ length: text.length - done }, letter).join(""))
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }
  function suggest() {
    let next = ""
    do next = Array.from({ length: 18 }, (_, n) => (n === 6 || n === 12 ? "-" : letter())).join("")
    while (!rules.every((rule) => rule.test(next)))
    set(next)
    setShown(true)
    settle(next)
  }
  function toggle() {
    setShown(!shown)
    if (!shown && value) settle(value)
    else setMess(null)
  }

  return (
    <div data-slot="password-field" className={cn("w-full max-w-[332px] text-[13px]", className)} {...props}>
      <div className="flex items-baseline justify-between px-1 pb-2.5">
        <label htmlFor={id} className="text-[14px] font-medium">
          {words.label}
        </label>
        <span className="transition-colors duration-300" style={{ color: score ? `color-mix(in oklab, ${tone}, var(--ink) 18%)` : "var(--ink-2)" }}>
          <Swap id={score}>{words.levels[score]}</Swap>
        </span>
      </div>
      <div className="relative flex h-14 items-center overflow-hidden rounded-[18px] bg-surface ps-4 pe-1.5 shadow-[0_0_0_1px_var(--line)] transition-shadow focus-within:shadow-[0_0_0_2px_var(--ink)] has-[button:focus-visible]:shadow-[0_0_0_1px_var(--line)] dark:bg-fill">
        <input
          ref={field}
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete="new-password"
          spellCheck={false}
          autoCapitalize="off"
          aria-describedby={`${id}-rules`}
          value={value}
          onChange={(event) => {
            cancelAnimationFrame(frame.current)
            setMess(null)
            set(event.target.value)
          }}
          className={cn("h-full min-w-0 flex-1 bg-transparent font-mono text-[16px] outline-none", !shown && value && "tracking-[0.14em]", mess !== null && "text-transparent caret-transparent")}
        />
        {mess !== null && (
          <span aria-hidden className="pointer-events-none absolute left-4 font-mono text-[16px]">
            {mess}
          </span>
        )}
        <button type="button" aria-label={words.suggest} title={words.suggest} onClick={suggest} className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink focus-ring">
          <RefreshCwIcon className="size-[18px]" />
        </button>
        <button type="button" aria-label={shown ? words.hide : words.show} onClick={toggle} className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:text-ink focus-ring">
          {shown ? <EyeOffIcon play="mount" className="size-[18px]" /> : <EyeIcon play="mount" className="size-[18px]" />}
        </button>
      </div>
      {/* Beads that run together. */}
      <div aria-hidden className="mt-3 flex h-1.5 px-1">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className="h-full flex-1 transition-[padding] duration-500 ease-spring motion-reduce:transition-none" style={{ paddingInlineEnd: n === 4 || score === 4 ? 0 : 5 }}>
            <span className="relative block h-full overflow-hidden bg-ink/12 transition-[border-radius] duration-500" style={{ borderRadius: score === 4 ? (n === 1 ? "9px 0 0 9px" : n === 4 ? "0 9px 9px 0" : 0) : 9 }}>
              <span className="absolute inset-0 origin-left transition-[transform,background-color] duration-[420ms] ease-plain motion-reduce:transition-none" style={{ transform: `scaleX(${score >= n ? 1 : 0})`, background: tone, transitionDelay: `${(n - 1) * 45}ms` }} />
            </span>
          </span>
        ))}
      </div>
      <ul id={`${id}-rules`} className="mt-3 flex gap-1.5">
        {rules.map((rule, n) => (
          <li key={rule.id} className={cn("flex h-7 items-center rounded-full px-2.5 text-[12px] font-medium transition-[background-color,color] duration-300", met[n] ? "bg-ok/14 text-ok-ink" : "bg-fill text-ink-2")}>
            <span className={cn("grid overflow-hidden transition-[grid-template-columns,opacity,margin] duration-300 ease-spring motion-reduce:transition-none", met[n] ? "me-1 grid-cols-[1fr]" : "grid-cols-[0fr] opacity-0")}>
              <span className="min-w-0 overflow-hidden">
                <CheckIcon className="size-3.5" />
              </span>
            </span>
            {rule.name}
          </li>
        ))}
      </ul>
      <Said>{value ? words.levels[score] : ""}</Said>
    </div>
  )
}

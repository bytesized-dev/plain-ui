"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { TagIcon } from "@/components/icons/tag"
import { XIcon } from "@/components/icons/x"
import { Spinner } from "@/components/ui/spinner"
import { attempt, money } from "@/lib/block-utils"
import { cn } from "@/lib/utils"

import { panel, play, Roll, Said } from "@/lib/motion-parts"

/*
 * Job: use a code before paying. One pill is the question, the field and the
 * answer: it opens to type in, and closes around the code it took. The total
 * rolls down to what is really paid.
 */

export type PromoAnswer = { /** Taken off, in the smallest unit. */ off: number; says: string } | { error: string }
export type PromoCodeLabels = { ask: string; field: string; apply: string; remove: (code: string) => string; total: string; saved: (amount: string) => string; failed: string }

const LABELS: PromoCodeLabels = { ask: "Add a code", field: "Discount code", apply: "Apply", remove: (c) => `Remove ${c}`, total: "Total", saved: (a) => `You save ${a}`, failed: "That did not work. Try again." }

type Props = Omit<React.ComponentProps<"section">, "children"> & {
  item: { name: string; detail: string; picture?: string }
  price: number
  onApply: (code: string) => PromoAnswer | Promise<PromoAnswer>
  onRemove?: () => void
  currency?: string
  locale?: string
  labels?: Partial<PromoCodeLabels>
}

export function PromoCode({ item, price, onApply, onRemove, currency = "USD", locale = "en-US", labels, className, ...props }: Props) {
  const words = { ...LABELS, ...labels }
  const [state, setState] = React.useState<"ask" | "typing" | "checking" | "taken">("ask")
  const [code, setCode] = React.useState("")
  const [won, setWon] = React.useState<{ off: number; says: string } | null>(null)
  const [problem, setProblem] = React.useState("")
  const pill = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const asker = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const cost = (n: number) => money(n, currency, { locale })
  const total = Math.max(0, price - (won?.off ?? 0))
  const open = state === "typing" || state === "checking"

  async function apply(event: React.FormEvent) {
    event.preventDefault()
    const text = code.trim().toUpperCase()
    if (!text || state !== "typing") return
    setState("checking")
    setProblem("")
    const answer = await attempt(() => onApply(text), words.failed)
    if (answer.ok && answer.value && typeof answer.value === "object" && "off" in answer.value) {
      setCode(text)
      setWon(answer.value as { off: number; says: string })
      setState("taken")
      return
    }
    setProblem(answer.ok ? words.failed : answer.message)
    setState("typing")
    play(pill.current, [0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: "ease-out" })
    requestAnimationFrame(() => input.current?.select())
  }

  const close = () => {
    setState("ask")
    setCode("")
    setWon(null)
    setProblem("")
    if (won) onRemove?.()
    requestAnimationFrame(() => asker.current?.focus())
  }

  const layer = "absolute inset-0 flex items-center transition-[opacity,filter,translate] duration-300 ease-plain motion-reduce:transition-none"
  const hidden = "pointer-events-none opacity-0 blur-[4px]"

  return (
    <section data-slot="promo-code" className={cn(panel, "w-full max-w-[324px] rounded-[26px] p-3", className)} {...props}>
      <div className="flex items-center gap-3">
        {item.picture && <img src={item.picture} alt="" className="size-14 rounded-[16px] object-cover" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium">{item.name}</p>
          <p className="truncate text-[12px] text-ink-2">{item.detail}</p>
        </div>
        <p className="pe-1 text-[14px] tabular-nums">{cost(price)}</p>
      </div>

      <div className="mt-3 h-11">
        <div
          ref={pill}
          className={cn(
            "relative h-11 overflow-hidden rounded-full transition-[width,background-color,box-shadow] duration-[460ms] ease-spring motion-reduce:transition-none",
            state === "taken" ? "bg-brand/14" : "bg-fill dark:bg-raised",
            open && "bg-field shadow-[inset_0_0_0_1.5px_var(--brand)] dark:bg-field",
            problem && open && "shadow-[inset_0_0_0_1.5px_var(--danger)]"
          )}
          style={{ width: open ? "100%" : state === "taken" ? `${Math.max(180, 118 + code.length * 10 + (won?.says.length ?? 0) * 7)}px` : 136 }}
        >
          <button
            ref={asker}
            type="button"
            inert={state !== "ask"}
            onClick={() => {
              /* The field takes the first letter, and a phone opens its keyboard. */
              flushSync(() => setState("typing"))
              input.current?.focus()
            }}
            className={cn(layer, "gap-2 rounded-full px-4 text-[13px] font-medium whitespace-nowrap focus-ring-inset", state !== "ask" && cn(hidden, "-translate-x-3"))}
          >
            <TagIcon className="size-4" />
            {words.ask}
          </button>
          <form onSubmit={apply} inert={!open} className={cn(layer, "ps-4 pe-1.5", !open && hidden, state === "ask" && "translate-x-4")}>
            <input
              ref={input}
              aria-label={words.field}
              placeholder={words.field}
              aria-invalid={Boolean(problem) || undefined}
              aria-describedby={`${id}-why`}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={code}
              readOnly={state === "checking"}
              onChange={(event) => {
                setCode(event.target.value)
                setProblem("")
              }}
              onKeyDown={(event) => event.key === "Escape" && close()}
              onBlur={() => !code && state === "typing" && setState("ask")}
              className="min-w-0 flex-1 bg-transparent text-[14px] font-medium tracking-[0.06em] uppercase outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-3 placeholder:normal-case"
            />
            <button type="submit" aria-label={words.apply} aria-disabled={!code.trim() || undefined} className="flex size-8 items-center justify-center rounded-full bg-ink text-page transition-[scale,opacity] duration-200 ease-spring focus-ring active:scale-90 aria-disabled:scale-75 aria-disabled:opacity-0">
              {state === "checking" ? <Spinner /> : <ArrowRightIcon className="size-4" />}
            </button>
          </form>
          <div inert={state !== "taken"} className={cn(layer, "gap-2 ps-4 pe-1.5 text-[13px] whitespace-nowrap", state !== "taken" && hidden)}>
            <TagIcon className="size-4 shrink-0 text-brand" />
            <span className="font-semibold tracking-[0.06em]">{code}</span>
            <span className="text-brand">{won?.says}</span>
            <button type="button" aria-label={words.remove(code)} onClick={close} className="ms-auto flex size-8 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-brand/14 hover:text-ink focus-ring">
              <XIcon className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
      <p id={`${id}-why`} role="status" className={cn("grid px-4 text-[12px] text-danger-ink transition-[grid-template-rows,opacity] duration-300 ease-plain motion-reduce:transition-none", problem ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
        <span className="overflow-hidden">
          <span className="block pt-1.5">{problem || "\u00a0"}</span>
        </span>
      </p>

      <div className="mt-3 flex items-end justify-between px-1 pb-1">
        <div>
          <p className="text-ink-2">{words.total}</p>
          <p className={cn("text-[12px] text-brand transition-opacity duration-300", !won && "opacity-0")}>{won ? words.saved(cost(price - total)) : "\u00a0"}</p>
        </div>
        <div className="flex items-baseline gap-2">
          <span aria-hidden className={cn("relative text-[14px] text-ink-3 tabular-nums transition-[opacity,translate] duration-300 ease-plain", won ? "opacity-100" : "translate-x-3 opacity-0")}>
            {cost(price)}
            <span className={cn("absolute top-1/2 left-0 h-px w-full origin-left bg-current transition-transform delay-200 duration-300", won ? "scale-x-100" : "scale-x-0")} />
          </span>
          <span className="text-[32px] font-semibold tracking-[-0.04em]">
            <Roll>{cost(total)}</Roll>
          </span>
        </div>
      </div>
      <Said>{won ? `${code}, ${won.says}. ${words.total} ${cost(total)}` : ""}</Said>
    </section>
  )
}

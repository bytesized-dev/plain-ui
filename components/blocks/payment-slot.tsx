"use client"

import * as React from "react"

import { newId, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { TriangleAlertIcon } from "@/components/icons/triangle-alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/*
 * Where the fields of your payment provider go. A card number belongs in
 * their frame and never in your page, so nothing here takes one.
 *
 * Their fields sit in a frame of their own and can't read your CSS, and most
 * of them refuse var() and see-through colours. So the slot reads the tokens
 * around it, turns them into plain ones, and does it again when the mode
 * changes.
 */

/** The tokens as plain values: every colour is a solid #rrggbb, laid over the field it sits on. */
type PaymentLook = {
  dark: boolean
  ink: string
  ink2: string
  ink3: string
  page: string
  field: string
  line: string
  focus: string
  brand: string
  danger: string
  /** Of an input, such as "10px". */
  radius: string
  fontFamily: string
  fontSize: string
}

const COLOURS = {
  ink: "--ink",
  ink2: "--ink-2",
  ink3: "--ink-3",
  page: "--page",
  field: "--field",
  line: "--line-field",
  focus: "--focus",
  brand: "--brand",
  danger: "--danger-ink",
} as const

/* Draws each colour on one pixel and reads it back, so oklch(), rgb() with an alpha and names all come out alike. */
function readLook(at: HTMLElement): PaymentLook | null {
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!pen) return null
  const probe = document.createElement("span")
  probe.hidden = true
  at.append(probe)
  const style = getComputedStyle(probe)
  const paint = (token: string) => {
    probe.style.color = `var(${token})`
    pen.fillStyle = style.color
    pen.fillRect(0, 0, 1, 1)
  }
  const colours = Object.fromEntries(
    Object.entries(COLOURS).map(([name, token]) => {
      paint("--page")
      if (name !== "page") paint("--field")
      paint(token)
      const [r, g, b] = pen.getImageData(0, 0, 1, 1).data
      return [name, `#${[r, g, b].map((part) => part.toString(16).padStart(2, "0")).join("")}`]
    })
  ) as Record<keyof typeof COLOURS, string>
  probe.style.borderRadius = "var(--radius)"
  const look = {
    ...colours,
    dark: style.colorScheme.includes("dark"),
    radius: style.borderTopLeftRadius,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
  }
  probe.remove()
  return look
}

/** The look around an element, read again when the mode or a class above it changes. Null on the server and on the first paint. */
function usePaymentLook(ref: React.RefObject<HTMLElement | null>) {
  const [look, setLook] = React.useState<PaymentLook | null>(null)
  React.useEffect(() => {
    const at = ref.current
    if (!at) return
    const read = () => {
      const next = readLook(at)
      setLook((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }
    const first = requestAnimationFrame(read)
    const seen = new MutationObserver(read)
    for (let above: HTMLElement | null = at; above; above = above.parentElement)
      seen.observe(above, { attributes: true, attributeFilter: ["class", "style", "data-density"] })
    return () => {
      cancelAnimationFrame(first)
      seen.disconnect()
    }
  }, [ref])
  return look
}

function PaymentSlot({
  children,
  status = "ready",
  label = "Payment details",
  failedText = "The payment form didn't load.",
  onRetry,
  className,
}: {
  /** The provider's fields. A function gets the look, to hand on to the provider. */
  children?: React.ReactNode | ((look: PaymentLook) => React.ReactNode)
  /** What the provider says of its own frame. The fields stay mounted while they load. */
  status?: "loading" | "ready" | "failed"
  /** Names the group for a screen reader. */
  label?: string
  failedText?: string
  /** Leave out to hide Try again. */
  onRetry?: () => void
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const look = usePaymentLook(ref)
  const waits = status === "loading" || (typeof children === "function" && !look)

  return (
    <div ref={ref} role="group" aria-label={label} aria-busy={status === "loading" || undefined} data-slot="payment-slot" className={cn("relative min-w-0", className)}>
      {status === "failed" ? (
        <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-(--radius) border border-line-field p-4 text-[length:var(--fs-ui)]">
          <TriangleAlertIcon className="size-4 shrink-0 text-danger-ink" />
          <p className="min-w-0 flex-1 basis-40">{failedText}</p>
          {onRetry && (
            <Button type="button" variant="outline" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      ) : children ? (
        <>
          <div inert={waits} className={cn(waits && "invisible min-h-[128px]")}>
            {typeof children === "function" ? look && children(look) : children}
          </div>
          {waits && (
            <div aria-hidden className="absolute inset-0 grid content-start gap-3">
              <Skeleton className="h-11 w-full rounded-(--radius)" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-11 rounded-(--radius)" />
                <Skeleton className="h-11 rounded-(--radius)" />
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="rounded-(--radius) border border-dashed border-line-field px-4 py-8 text-center text-[length:var(--fs-ui)] text-ink-2">
          The fields of your payment provider go here.
        </p>
      )}
    </div>
  )
}

type PayProblemKind = "declined" | "no-funds" | "wrong-code" | "expired" | "not-confirmed" | "price-changed" | "unknown"

/** What went wrong and what to do next. */
type PayProblem = { kind: PayProblemKind; title: string; help: string }

/** The words for each. Change them here. */
const PAY_PROBLEMS: Record<PayProblemKind, { title: string; help: string }> = {
  declined: { title: "Your card was declined", help: "Nothing was charged. Try another way to pay, or ask your bank why." },
  "no-funds": { title: "There isn't enough money on this card", help: "Nothing was charged. Try another way to pay." },
  "wrong-code": { title: "The security code is wrong", help: "Nothing was charged. Check the code on your card and try again." },
  expired: { title: "This card has expired", help: "Nothing was charged. Use a card that is still valid." },
  "not-confirmed": { title: "Your bank didn't confirm the payment", help: "Nothing was charged. Try again and approve it with your bank, or use another way to pay." },
  "price-changed": { title: "The price has changed", help: "Nothing was charged. Look at the new total before you pay." },
  unknown: { title: "We don't know yet if this went through", help: "The connection was lost. Check before you pay again, so you are not charged twice." },
}

/* Without a way to check, paying again with the same key is what is left. */
const TRY_AGAIN = "The connection was lost. Try again. It is the same payment, so you are not charged twice."

/** What `onPay` may answer. It worked, unless it answers an `error`. `problem` says which kind, "declined" when left out. */
type PayAnswer = { error: string; problem?: PayProblemKind } | SaveAnswer

type Payment = {
  /** The same for every try until there is an answer. Send it as the idempotency key, so a second try can't charge twice. */
  key: string
  /** Call it when the bank asks the person to approve, so the screen says so. */
  confirming: () => void
}

type PayState = "idle" | "paying" | "confirming" | "checking" | "failed" | "unknown" | "paid"

function problemFrom(answer: unknown): PayProblem | null {
  if (typeof answer !== "object" || answer === null || !("error" in answer) || !answer.error) return null
  const asked = "problem" in answer ? answer.problem : undefined
  const kind = typeof asked === "string" && Object.hasOwn(PAY_PROBLEMS, asked) ? (asked as PayProblemKind) : "declined"
  return { kind, title: PAY_PROBLEMS[kind].title, help: typeof answer.error === "string" ? answer.error : PAY_PROBLEMS[kind].help }
}

/**
 * Runs one payment at a time. A callback that answers `{ error }` was refused:
 * nothing was charged and the next try is a new payment. One that throws has
 * lost the connection, so nobody knows: the order and its key are kept,
 * `check` asks your server, and paying again sends the very same order.
 */
function usePay<Order>({
  onPay,
  onCheck,
  onPaid,
  onPriceChanged,
  defaultProblem,
  lost,
}: {
  onPay?: (order: Order, payment: Payment) => PayAnswer | Promise<PayAnswer>
  /** Asks your server what became of a payment. Answers like onPay. */
  onCheck?: (key: string) => PayAnswer | Promise<PayAnswer>
  /** Runs once it was paid, by `pay` or by `check`, with the order and what your server answered. The order is missing on a page that was opened again. */
  onPaid?: (order: Order | undefined, answer: unknown) => void
  /** Runs when it was refused because the price is another one now. Ask for the new total here. */
  onPriceChanged?: () => void
  /** Starts with this problem showing, for a page that was sent back from a bank. "unknown" needs `onCheck`. */
  defaultProblem?: PayProblemKind
  /** A payment that got lost in a window that was closed since. It starts with that one, so it can't be paid twice. */
  lost?: { order: Order; key: string } | null
}) {
  const [state, setState] = React.useState<PayState>(lost ? "unknown" : defaultProblem ? (defaultProblem === "unknown" ? "unknown" : "failed") : "idle")
  const [problem, setProblem] = React.useState<PayProblem | null>(() => {
    const kind = lost ? "unknown" : defaultProblem
    return kind ? { kind, ...PAY_PROBLEMS[kind], ...(lost && !onCheck && { help: TRY_AGAIN }) } : null
  })
  /* True when the order that got lost is still here. */
  const [hasOrder, setHasOrder] = React.useState(!!lost)
  const running = React.useRef(false)
  const turn = React.useRef(0)
  const kept = React.useRef<{ order: Order; key: string } | null>(lost ?? null)
  const nobodyKnows = (): PayProblem => ({ kind: "unknown", ...PAY_PROBLEMS.unknown, ...(!onCheck && { help: TRY_AGAIN }) })

  /* A page the browser froze when it went to a provider, and shows again on Back. The answer may never come then. */
  React.useEffect(() => {
    const back = (event: PageTransitionEvent) => {
      if (!event.persisted || !running.current) return
      turn.current++
      running.current = false
      setHasOrder(!!kept.current)
      setProblem(nobodyKnows())
      setState("unknown")
    }
    window.addEventListener("pageshow", back)
    return () => window.removeEventListener("pageshow", back)
  })

  const run = async (now: PayState, ask: () => PayAnswer | Promise<PayAnswer>) => {
    if (running.current) return false
    running.current = true
    const mine = ++turn.current
    setState(now)
    setProblem(null)
    let found: PayProblem | null
    let answer: unknown
    try {
      answer = await ask()
      found = problemFrom(answer)
    } catch {
      found = nobodyKnows()
    }
    if (mine !== turn.current) return false
    running.current = false
    const order = kept.current?.order
    if (found?.kind !== "unknown") kept.current = null
    setHasOrder(!!kept.current)
    setProblem(found)
    if (found?.kind === "price-changed") onPriceChanged?.()
    setState(!found ? "paid" : found.kind === "unknown" ? "unknown" : "failed")
    if (!found) onPaid?.(order, answer)
    return !found
  }

  const send = (order: Order) => {
    if (!onPay) return Promise.resolve(false)
    const payment = (kept.current ??= { order, key: newId("pay") })
    return run("paying", () => onPay(payment.order, { key: payment.key, confirming: () => running.current && setState("confirming") }))
  }
  /* Somebody can ask what became of it, or send the very same order again. */
  const canAsk = state === "unknown" && (!!onCheck || (!!onPay && hasOrder))
  const ask = () => {
    if (onCheck) return run("checking", () => onCheck(kept.current?.key ?? ""))
    return kept.current ? send(kept.current.order) : Promise.resolve(false)
  }

  return {
    state,
    problem,
    /** True while a second press, or a change of the order, must not happen. */
    busy: state === "paying" || state === "confirming" || state === "checking" || state === "paid",
    /** Answers true when it was paid. */
    pay: (order: Order) => (state === "paid" ? Promise.resolve(false) : send(order)),
    /** Finds out what became of a lost payment. Without onCheck it sends the very same order again, with the same key. Not there when nothing got lost. */
    check: canAsk ? ask : undefined,
    /** The words for the button that runs `check`. */
    checkLabel: onCheck ? "Check the payment" : "Try again",
    /** True while a window must not close: money moves, or a payment got lost and its key would be gone. */
    holds: state === "paying" || state === "confirming" || state === "checking" || canAsk,
    /** Takes the problem away, for when somebody changes how they pay. It keeps one that is not known yet. */
    clear: () => {
      if (running.current || state !== "failed") return
      setProblem(null)
      setState("idle")
    },
    /** Ready for another payment, on a screen that stays open after one. A payment that runs or is not known yet stays. */
    reset: () => {
      if (running.current || kept.current) return
      setProblem(null)
      setState("idle")
    },
  }
}

/**
 * What a payment is doing, under the way to pay: the bank that waits for a yes,
 * or why it was refused and what to do next. It takes the focus when something
 * went wrong. While nobody knows if it went through, it offers to check.
 */
function PaymentProblem({
  pay,
  onPaid,
  confirmingText = "Your bank wants you to approve this payment. Do that in your banking app, and keep this page open.",
  checkLabel,
  className,
}: {
  /** What usePay gave you. */
  pay: Pick<ReturnType<typeof usePay>, "state" | "problem" | "check"> & { checkLabel?: string }
  /** Runs when a check finds that it was paid. */
  onPaid?: () => void
  confirmingText?: string
  checkLabel?: string
  className?: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const { problem, state, check } = pay
  React.useEffect(() => {
    if (problem) box.current?.focus({ preventScroll: true })
    if (problem) box.current?.scrollIntoView({ block: "nearest" })
  }, [problem])

  if (state === "confirming")
    return (
      <p role="status" data-slot="payment-problem" className={cn("rounded-(--radius) border border-line-field p-4", className)}>
        {confirmingText}
      </p>
    )
  if (!problem) return null
  return (
    <div ref={box} role="alert" tabIndex={-1} data-slot="payment-problem" className={cn("flex items-start gap-3 rounded-(--radius) border border-danger bg-danger/8 p-4 outline-none", className)}>
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-danger-ink" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-danger-ink">{problem.title}</p>
        <p className="mt-0.5 text-ink">{problem.help}</p>
        {check && (
          <Button type="button" variant="outline" className="mt-3" onClick={async () => (await check()) && onPaid?.()}>
            {checkLabel ?? pay.checkLabel ?? "Check the payment"}
          </Button>
        )}
      </div>
    </div>
  )
}

const SHORT: Record<string, string> = { visa: "VISA", mastercard: "MC", amex: "AMEX", "american express": "AMEX", discover: "DISC", diners: "DC", jcb: "JCB", unionpay: "UP" }

/** The kind of card in plain letters. The networks' logos are theirs, so add those yourself if your agreement lets you. */
function CardMark({ brand, className }: { brand: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={brand}
      className={cn("inline-grid h-5 w-8 shrink-0 place-items-center rounded-[4px] border border-line-field bg-surface text-[9px] leading-none font-bold tracking-[0.02em] text-ink", className)}
    >
      {SHORT[brand.toLowerCase()] ?? brand.slice(0, 4).toUpperCase()}
    </span>
  )
}

export { PaymentSlot, PaymentProblem, CardMark, usePaymentLook, usePay, PAY_PROBLEMS }
export type { PaymentLook, PayAnswer, PayProblem, PayProblemKind, PayState, Payment }

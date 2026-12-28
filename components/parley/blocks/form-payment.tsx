"use client"

import * as React from "react"

import { sayMoney, type FormQuestion } from "@/lib/form-model"
import { put, type FormWords } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { LockIcon } from "@/components/icons/lock"
import { PaymentProblem, usePay, type PayAnswer } from "@/components/blocks/payment-slot"
import { useCard, type ParleyCard } from "@/components/parley/blocks/card"
import { Spinner } from "@/components/ui/spinner"

/** What is kept of a payment. The card itself never is. */
type ParleyReceipt = { id: string; amount: string; currency: string; last4?: string }
/** Charges the price of the question. Look it up in the form on your server, and refuse when it is not the price that was shown here. Throw when nobody knows if it went through: the same key is sent again then. */
type ParleyCharge = (question: FormQuestion, card: ParleyCard, key: string) => Promise<{ receipt: ParleyReceipt } | { error: string }>

/** A payment inside a form: the price, a card, and what became of it. */
function ParleyFormPayment({ question, value, onValueChange, onPaid, onPay, onHold, trial, words, labelledBy, describedBy }: { question: FormQuestion; value?: ParleyReceipt; onValueChange: (receipt: ParleyReceipt) => void; /** Runs once it was paid. */ onPaid?: (receipt: ParleyReceipt) => void; onPay?: ParleyCharge; /** True while they must not leave: money moves, or nobody knows if it did. */ onHold?: (hold: boolean) => void; /** Only a try: one press, no card, no money. */ trial?: boolean; words: FormWords; labelledBy?: string; describedBy?: string }) {
  const root = React.useRef<HTMLDivElement>(null)
  const { card, check, fields } = useCard(root, { number: words.cardNumber, expires: words.expires, code: words.code, name: words.cardName, numberWrong: words.cardWrong, numberMissing: words.cardWrong, expiresWrong: words.expiresWrong, expired: words.expiresWrong, codeWrong: words.codeWrong, nameWrong: words.nameWrong })
  const pay = usePay<ParleyCard>({
    onPay: async (order, { key }) => (await onPay!(question, order, key)) as PayAnswer,
    onPaid: (_, answer) => done((answer as { receipt: ParleyReceipt }).receipt),
  })
  const amount = sayMoney(question.price ?? 0, question.currency, words.locale)
  const lost = pay.state === "unknown"

  React.useLayoutEffect(() => {
    onHold?.(pay.holds)
    return () => onHold?.(false)
  }, [onHold, pay.holds])

  /* The button that had the focus goes away, so what was paid takes it. */
  const receiptAt = React.useRef<HTMLParagraphElement>(null)
  const paidHere = React.useRef(false)
  React.useLayoutEffect(() => {
    if (value && paidHere.current) receiptAt.current?.focus({ preventScroll: true })
    paidHere.current = false
  }, [value])

  function done(receipt: ParleyReceipt) {
    paidHere.current = true
    onValueChange(receipt)
    onPaid?.(receipt)
  }
  function send() {
    if (trial) return done({ id: "trial", amount: String(question.price ?? 0), currency: question.currency ?? "USD" })
    if (pay.busy || pay.holds) return
    pay.clear()
    if (check()) void pay.pay(card)
  }

  if (value)
    return (
      <p ref={receiptAt} tabIndex={-1} role="status" className="flex max-w-xl items-center gap-3 rounded-(--corner) bg-(--tint) p-4 outline-none">
        <CircleCheckIcon aria-hidden play="none" className="size-6 shrink-0 text-brand" />
        <span>
          <span className="block font-semibold">{put(words.paid, { n: sayMoney(Number(value.amount), value.currency, words.locale) })}</span>
          {value.last4 && <span className="block text-[14px] text-ink-2">{put(words.cardEnd, { n: value.last4 })}</span>}
        </span>
      </p>
    )
  return (
    <div
      ref={root}
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onKeyDown={(event) => {
        /* Enter in the card pays. It does not go on to the next question. */
        if (event.key !== "Enter" || event.nativeEvent.isComposing || !(event.target as HTMLElement).matches("input")) return
        event.preventDefault()
        send()
      }}
      className="grid max-w-md gap-4 rounded-(--corner) border border-line-field bg-fill p-5 [&_input]:text-[16px]"
    >
      <p className="text-[calc(28px*var(--scale))] leading-none font-medium tabular-nums">{amount}</p>
      {trial || onPay ? (
        <>
          {trial ? <p className="text-[14px] text-ink-2">{words.payTry}</p> : <div inert={lost || pay.busy} className="grid gap-4">{fields}</div>}
          <PaymentProblem
            pay={{ ...pay, checkLabel: words.payCheck, problem: pay.problem && (lost ? { ...pay.problem, title: words.payLost, help: words.payLostHelp } : { ...pay.problem, title: words.payFailed }) }}
            confirmingText={words.payBank}
          />
          {!lost && (
            <button type="button" data-pay onClick={send} aria-disabled={pay.busy || undefined} className={cn("inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-(--corner) bg-brand px-6 text-[17px] font-semibold text-brand-ink transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) aria-disabled:opacity-70")}>
              {pay.busy ? <Spinner className="size-4" /> : <LockIcon aria-hidden play="none" className="size-4" />}
              {pay.busy ? words.paying : put(words.payNow, { n: amount })}
            </button>
          )}
        </>
      ) : (
        <p className="text-[15px] text-ink-2">{words.payOff}</p>
      )}
    </div>
  )
}

export { ParleyFormPayment, type ParleyCharge, type ParleyReceipt }

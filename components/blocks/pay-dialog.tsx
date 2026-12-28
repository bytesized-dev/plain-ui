"use client"

import * as React from "react"

import { useAnswer } from "@/lib/block-hooks"
import { formatDate, held, money } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { PaymentProblem, PaymentSlot, usePay, type PayAnswer, type Payment, type PaymentLook, type PayProblemKind } from "@/components/blocks/payment-slot"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

/*
 * Paying for a change inside an app: the lines and what is due today, which
 * card, and one button with the price on it. Your server works out the sums.
 * Draw it only while it is open, so each payment starts fresh.
 */

type PayWay = { id: string; brand: string; last4: string }
type PayQuote = {
  lines: { label: string; amount: number }[]
  dueToday: number
  /** What is charged later, and the day. */
  next?: { amount: number; on: string }
  /** The day the change starts, when it is not today. */
  startsOn?: string
}

function PayDialog<Order>({
  title,
  description,
  order,
  quote: fixed,
  quoteKey = "",
  onQuote,
  ways = [],
  onPay,
  onCheck,
  onPaid,
  onClose,
  onCloseAutoFocus,
  payment,
  paymentStatus,
  onPaymentRetry,
  defaultProblem,
  every = "a month",
  cancelText = "until you cancel",
  payLabel = "Pay",
  confirmLabel = "Confirm",
  closeLabel = "Go back",
  currency = "USD",
  locale = "en-US",
  className,
  payClassName,
  closeClassName,
  children,
}: {
  title: React.ReactNode
  /** Under the title. A function gets the quote, or nothing while it loads. */
  description: React.ReactNode | ((quote?: PayQuote) => React.ReactNode)
  /** What to send to onPay. It gets the id of the saved card, or "new". */
  order: (wayId: string) => Order
  /** An amount you know already. Leave out onQuote then. */
  quote?: PayQuote
  /** Another key asks for another quote. */
  quoteKey?: string
  onQuote?: () => unknown
  /** Saved cards and accounts. The first one is picked. */
  ways?: PayWay[]
  onPay?: (order: Order, payment: Payment) => unknown
  onCheck?: (key: string) => PayAnswer | Promise<PayAnswer>
  /** Runs once it is paid, with what onPay answered. */
  onPaid: (answer: unknown, quote?: PayQuote) => void
  onClose: () => void
  /** Where the focus goes after. It goes back to the button that opened this by itself. */
  onCloseAutoFocus?: (event: Event) => void
  /** The fields of your payment provider, for a card that is not saved. */
  payment?: React.ReactNode | ((look: PaymentLook) => React.ReactNode)
  paymentStatus?: "loading" | "ready" | "failed"
  onPaymentRetry?: () => void
  defaultProblem?: PayProblemKind
  /** After the later amount, such as "a year". */
  every?: string
  cancelText?: string
  payLabel?: string
  /** The button when nothing is due today. */
  confirmLabel?: string
  closeLabel?: string
  currency?: string
  locale?: string
  /** For the look of a screen, which a popup is drawn outside of. */
  className?: string
  payClassName?: string
  closeClassName?: string
  /** More of your own, above the sums. It is locked while it pays. */
  children?: React.ReactNode
}) {
  const [wayId, setWayId] = React.useState(ways[0]?.id ?? "new")
  const asked = useAnswer<PayQuote>(fixed ? "" : quoteKey || "quote", () => onQuote?.(), "We couldn't work out the price.")
  const quote = fixed ?? asked.data
  const pay = usePay<Order>({ onPay: onPay as (order: Order, payment: Payment) => Promise<PayAnswer>, onCheck, defaultProblem, onPriceChanged: asked.retry, onPaid: (_, answer) => onPaid(answer, quote) })
  const locked = pay.busy || pay.state === "unknown"
  const dates = React.useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }), [locale])
  const cash = (amount: number) => money(amount, currency, { locale })

  return (
    <Dialog open onOpenChange={(open) => !open && !pay.holds && onClose()}>
      <DialogContent data-slot="pay-dialog" onCloseAutoFocus={onCloseAutoFocus} data-density="comfortable" className={cn("sm:max-w-[480px]", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{typeof description === "function" ? description(quote) : description}</DialogDescription>
        </DialogHeader>
        <DialogBody className="grid grid-cols-[minmax(0,1fr)] gap-5">
          {children && (
            <fieldset disabled={locked} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
              {children}
            </fieldset>
          )}
          <div aria-busy={asked.loading} className="rounded-[max(4px,var(--radius))] border border-line p-4">
            {asked.loading && !fixed && (
              <div role="status" aria-label="Working out the price" className="grid gap-3">
                <Skeleton className="h-5" />
                <Skeleton className="h-5 w-2/3" />
              </div>
            )}
            {asked.error && (
              <div role="alert" className="flex items-center justify-between gap-3 text-danger-ink">
                {asked.error}
                <Button variant="outline" className={closeClassName} onClick={asked.retry}>
                  Try again
                </Button>
              </div>
            )}
            {quote && (
              <dl className="grid gap-2 tabular-nums">
                {quote.lines.map((line, n) => (
                  <div key={n} className="flex justify-between gap-4 text-ink-2">
                    <dt>{line.label}</dt>
                    <dd>{cash(line.amount)}</dd>
                  </div>
                ))}
                <div className={cn("flex justify-between gap-4 text-[16px] font-semibold", quote.lines.length > 0 && "border-t border-line pt-3")}>
                  <dt>Due today</dt>
                  <dd>{cash(quote.dueToday)}</dd>
                </div>
              </dl>
            )}
          </div>
          <fieldset disabled={locked}>
            <legend className="mb-2 font-medium">Pay with</legend>
            {ways.length > 0 && (
              <Select
                value={wayId}
                disabled={locked}
                onValueChange={(id) => {
                  setWayId(id)
                  pay.clear()
                }}
              >
                <SelectTrigger aria-label="Pay with" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={className}>
                  {ways.map((way) => (
                    <SelectItem key={way.id} value={way.id}>
                      {way.brand} ending {way.last4}
                    </SelectItem>
                  ))}
                  <SelectItem value="new">Another card</SelectItem>
                </SelectContent>
              </Select>
            )}
            {wayId === "new" && (
              <PaymentSlot status={paymentStatus} onRetry={onPaymentRetry} className={cn(ways.length > 0 && "mt-4")}>
                {payment}
              </PaymentSlot>
            )}
          </fieldset>
          <PaymentProblem pay={pay} />
          {quote && (
            <p className="text-[13px] text-ink-2">
              {quote.dueToday > 0 ? `${cash(quote.dueToday)} is charged now.` : "Nothing is charged now."}
              {quote.next && ` From ${formatDate(quote.next.on, dates)} it is ${cash(quote.next.amount)} ${every} ${cancelText}.`}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" className={closeClassName} {...held(pay.holds)} onClick={onClose}>
            {closeLabel}
          </Button>
          {onPay && pay.state !== "unknown" && (
            <Button className={payClassName} {...held(pay.busy || !quote)} onClick={() => void pay.pay(order(wayId))}>
              {pay.busy && <Spinner />}
              {pay.state === "confirming" ? "Waiting for your bank" : pay.busy ? "Paying" : !quote ? payLabel : quote.dueToday > 0 ? `${payLabel} ${cash(quote.dueToday)}` : confirmLabel}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { PayDialog }
export type { PayQuote, PayWay }

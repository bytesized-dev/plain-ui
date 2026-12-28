"use client"

import * as React from "react"
import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"

import { useAnswer, useArrived, useFollowed, useNextFocus, useNotice, usePages, useSaves } from "@/lib/block-hooks"
import { amountText, followLink, formatDate, held, money, readAmount, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { PayDialog, type PayQuote, type PayWay } from "@/components/blocks/pay-dialog"
import { PaymentProblem, PaymentSlot, usePay, type PayAnswer, type Payment, type PaymentLook, type PayProblemKind } from "@/components/blocks/payment-slot"
import { emailProblem, TextField, useFields } from "@/components/blocks/text-fields"
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right"
import { CheckIcon } from "@/components/icons/check"
import { DownloadIcon } from "@/components/icons/download"
import { FileIcon } from "@/components/icons/file"
import { KeyIcon } from "@/components/icons/key"
import { TriangleAlertIcon } from "@/components/icons/triangle-alert"
import { UsersIcon } from "@/components/icons/users"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { CopyButton } from "@/components/ui/copy-button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "@/components/ui/number-field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"

/*
 * One product on a page of its own: the product at the left, the form at the
 * right, a page that waits, a page with what was bought, and the page where a
 * customer comes back for orders, subscriptions and invoices.
 *
 * A product has one of five prices: fixed, by seat, pay what you want, free, or
 * by use. Each can have a trial, a discount and an interval.
 *
 * The look is this screen's own. Change the colours here. --brand is the deep
 * ice blue of the buttons, --ice and --ice-2 the ground behind the product.
 */
const look = cn(
  "[font-family:'Geist_Variable',system-ui,sans-serif]",
  "[--page:#ffffff] [--surface:#ffffff] [--field:#ffffff] [--fill:#f0f5f8] [--hover:#e8f0f4] [--raised:#ffffff] [--ice:#e4f1f8] [--ice-2:#f5fafc]",
  "[--ink:#0c1d28] [--ink-2:#4d616e] [--ink-3:#5f7380] [--line:#dbe5eb] [--line-field:#7f919c] [--edge:#7f919c]",
  "[--brand:#0a6c9b] [--brand-ink:#ffffff] [--focus:#0a6c9b] [--danger:#cc3b36] [--danger-ink:#ab2a26]",
  "[--elev-card:0_0_#0000] [--elev-raised:0_1px_2px_rgb(10_40_60/0.14)] [--elev-pop:0_20px_48px_-14px_rgb(10_40_60/0.3)]",
  "dark:[--page:#0b1319] dark:[--surface:#101b23] dark:[--field:#0d171e] dark:[--fill:#182630] dark:[--hover:#1e2e39] dark:[--raised:#2a3c48] dark:[--ice:#12303f] dark:[--ice-2:#0c1820]",
  "dark:[--ink:#eaf3f8] dark:[--ink-2:#9fb3bf] dark:[--ink-3:#8b9faa] dark:[--line:#20303b] dark:[--line-field:#687c88] dark:[--edge:#687c88]",
  "dark:[--brand:#7cc9ee] dark:[--brand-ink:#04222f] dark:[--focus:#7cc9ee] dark:[--danger:#f0716a] dark:[--danger-ink:#ff9d97]",
  "dark:[--elev-pop:0_20px_48px_-10px_rgb(0_0_0/0.7)]",
  "[--radius:8px] [--card-radius:14px] [--control:40px] [--fs-ui:14px]"
)

const box = "rounded-(--card-radius) border border-line bg-surface"
const solid = "h-10 rounded-[9px] bg-brand px-4 font-medium text-brand-ink hover:bg-brand/90"
const quiet = "h-10 rounded-[9px] border-line-field px-4 shadow-none"

/* ------------------------------------------------------------------ types */

type GlacierView = "checkout" | "waiting" | "done" | "customer"

type GlacierPrice =
  | { kind: "fixed"; amount: number }
  | { kind: "seats"; /** For one. */ amount: number; min?: number; max?: number }
  | { kind: "open"; /** The least they can pay. */ min: number; suggested: number }
  | { kind: "free" }
  | { kind: "usage"; /** What is paid in any case. */ amount: number; uses: { label: string; /** Such as "$0.02 for each minute". */ price: string }[] }

type GlacierProduct = {
  id: string
  name: string
  summary?: string
  picture?: React.ReactNode
  price: GlacierPrice
  /** Leave it out for something bought once. */
  interval?: "month" | "year"
  trialDays?: number
  /** What a discount does, such as "30% off for three months". */
  offer?: string
  includes?: string[]
}
/** Something else you want to know. */
type GlacierField = { id: string; label: string; kind: "text" | "select" | "check"; options?: string[]; required?: boolean }
type GlacierChoice = { seats: number; /** For a price they choose. */ amount?: number; country: string; postcode: string; business: boolean; taxId: string; coupon: string }
type GlacierQuote = {
  lines: { label: string; amount: number }[]
  dueToday: number
  /** Each bill after today, in order. The second one is for when a discount ends. */
  later?: { amount: number; on: string }[]
  /** What the coupon does. */
  coupon?: string
  couponError?: string
  taxIdError?: string
}
type GlacierOrder = GlacierChoice & { productId: string; email: string; name: string; company: string; answers: Record<string, string | boolean> }
type GlacierThing = { kind: "key"; label: string; value: string } | { kind: "file"; label: string; href: string; size?: string } | { kind: "invite"; label: string; href: string }

type GlacierPastOrder = { id: string; date: string; name: string; amount: number; status: "paid" | "refunded"; things?: GlacierThing[] }
type GlacierSubscription = {
  id: string
  name: string
  amount: number
  interval: "month" | "year"
  status: "active" | "trial" | "ending" | "past-due"
  /** The next bill, or the last day. */
  on: string
  /** What is left to pay when a bill failed. */
  owed?: number
  /** Others to move to. */
  options?: { id: string; name: string; amount: number }[]
}
type GlacierCustomer = { email: string; orders: GlacierPastOrder[]; subscriptions: GlacierSubscription[]; cards?: PayWay[] }
type GlacierBill = { subscriptionId: string; cardId: string }
type GlacierChange = { subscriptionId: string; optionId: string; cardId: string }

type GlacierCheckoutScreenProps = {
  /** Who sells it. */
  appName?: string
  logo?: React.ReactNode
  product?: GlacierProduct
  fields?: GlacierField[]
  countries?: { code: string; name: string }[]
  /** Where the form starts. */
  start?: Partial<Omit<GlacierOrder, "productId" | "answers">>
  customer?: GlacierCustomer
  currency?: string
  locale?: string
  payment?: React.ReactNode | ((look: PaymentLook) => React.ReactNode)
  paymentStatus?: "loading" | "ready" | "failed"
  onPaymentRetry?: () => void
  onQuote?: (choice: GlacierChoice) => Promise<GlacierQuote | { error: string }>
  /** Answer the id of the order. */
  onPay?: (order: GlacierOrder, payment: Payment) => Promise<{ orderId: string } | PayAnswer> | PayAnswer
  onCheck?: (key: string) => PayAnswer | Promise<PayAnswer>
  /** Answers once what they bought is ready. */
  onReady?: (orderId: string) => Promise<GlacierThing[] | { error: string }>
  /** What a change of a subscription costs. */
  onChangeQuote?: (subscriptionId: string, optionId: string) => Promise<PayQuote | { error: string }>
  onChange?: (change: GlacierChange, payment: Payment) => Promise<{ subscription: GlacierSubscription } | PayAnswer> | PayAnswer
  /** Pay a bill that failed. */
  onSettle?: (bill: GlacierBill, payment: Payment) => Promise<{ subscription: GlacierSubscription } | PayAnswer> | PayAnswer
  onCancel?: (subscriptionId: string) => SaveAnswer | Promise<SaveAnswer>
  onResume?: (subscriptionId: string) => SaveAnswer | Promise<SaveAnswer>
  /** Make an invoice with these details and open it. */
  onInvoice?: (orderId: string, details: { name: string; address: string; taxId: string }) => SaveAnswer | Promise<SaveAnswer>
  onNavigate?: (href: string) => void
  termsHref?: string
  privacyHref?: string
  loading?: boolean
  error?: string
  onRetry?: () => void
  defaultView?: GlacierView
  defaultOrderId?: string
  defaultProblem?: PayProblemKind
  onViewChange?: (view: GlacierView) => void
  className?: string
}

const NONE: never[] = []
const COUNTRIES = [
  ["AU", "Australia"],
  ["BR", "Brazil"],
  ["CA", "Canada"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["IN", "India"],
  ["JP", "Japan"],
  ["NL", "Netherlands"],
  ["PH", "Philippines"],
  ["ES", "Spain"],
  ["GB", "United Kingdom"],
  ["US", "United States"],
].map(([code, name]) => ({ code, name }))

type Words = { currency: string; cash: (amount: number) => string; day: (iso?: string) => string; every: (interval?: "month" | "year") => string }

/* ----------------------------------------------------------------- screen */

/** The state starts from the data, so it starts again once that is there. */
function GlacierCheckoutScreen(props: GlacierCheckoutScreenProps) {
  const arrived = useArrived(!props.loading && !props.error)
  return <GlacierCheckout key={String(arrived)} {...props} />
}

function GlacierCheckout({
  appName = "Acme",
  logo,
  product,
  fields = NONE,
  countries = COUNTRIES,
  start,
  customer,
  currency = "USD",
  locale = "en-US",
  payment,
  paymentStatus,
  onPaymentRetry,
  onQuote,
  onPay,
  onCheck,
  onReady,
  onChangeQuote,
  onChange,
  onSettle,
  onCancel,
  onResume,
  onInvoice,
  onNavigate,
  termsHref,
  privacyHref,
  loading = false,
  error,
  onRetry,
  defaultView = "checkout",
  defaultOrderId,
  defaultProblem,
  onViewChange,
  className,
}: GlacierCheckoutScreenProps) {
  const root = useNextFocus<HTMLDivElement>()
  const { page, go, heading } = usePages<GlacierView>(defaultView, onViewChange)
  const [orderId, setOrderId] = React.useState(defaultOrderId ?? "")
  const ready = useAnswer<GlacierThing[]>(onReady && orderId && (page === "waiting" || page === "done") ? orderId : "", () => onReady?.(orderId), "It takes longer than usual.")
  const things = ready.data
  const dates = React.useMemo(() => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), [locale])
  const words: Words = {
    currency,
    cash: (amount) => money(amount, currency, { locale, ...(amount % 100 === 0 && { minimumFractionDigits: 0 }) }),
    day: (iso) => formatDate(iso, dates),
    every: (interval) => (interval ? ` a ${interval}` : ""),
  }
  const link = (href: string) => ({ href, onClick: (event: React.MouseEvent) => followLink(event, href, onNavigate) })
  const shown = page === "waiting" && things ? "done" : page

  /* The page that waits becomes the page with what was bought. */
  React.useEffect(() => {
    if (page === "waiting" && things) go("done")
  })

  let body: React.ReactNode
  if (error) {
    body = (
      <div className="mx-auto grid max-w-[420px] justify-items-center gap-3 px-6 py-32 text-center">
        <TriangleAlertIcon className="size-6 text-danger-ink" />
        <h1 className="text-[20px] font-semibold">This page didn&apos;t load</h1>
        <p role="alert" className="text-ink-2">
          {error}
        </p>
        {onRetry && (
          <Button className={cn(solid, "mt-2")} onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    )
  } else if (loading) {
    body = (
      <div role="status" aria-label="Loading the checkout" className="grid min-h-svh md:grid-cols-2">
        <h1 className="sr-only">Checkout</h1>
        <div className="grid content-start gap-5 bg-(--ice-2) p-16 max-md:p-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64" />
        </div>
        <div className="grid content-start gap-5 p-16 max-md:p-6">
          <Skeleton className="h-10" />
          <Skeleton className="h-40" />
          <Skeleton className="h-10" />
        </div>
      </div>
    )
  } else if (shown === "customer" && customer) {
    body = <Customer {...{ customer, words, heading, appName, logo, link, currency, locale, payment, paymentStatus, onPaymentRetry, onCheck, onChangeQuote, onChange, onSettle, onCancel, onResume, onInvoice }} />
  } else if (shown === "waiting" || shown === "done") {
    body = (
      <div className="mx-auto max-w-[520px] px-6 py-24 max-sm:px-4 max-sm:py-12">
        <div aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-(--ice) text-brand">{things || !orderId ? <CheckIcon className="size-6" /> : <Spinner className="size-6" />}</div>
        <h1 ref={heading} tabIndex={-1} className="mt-6 text-center text-[28px] leading-9 font-semibold tracking-[-0.03em] outline-none">
          {things ? "It is yours" : orderId ? "Getting it ready" : "Thank you"}
        </h1>
        <p role="status" className="mt-2 text-center text-balance text-ink-2">
          {things ? `Thank you. The receipt for order ${orderId} is in your inbox.` : !orderId ? "You have paid. What you bought is on its way to your inbox." : ready.error ? "" : "You have paid. This takes a few seconds, and it goes on if you close the page."}
        </p>
        {ready.error && (
          <div role="alert" className="mt-6 grid justify-items-center gap-3 text-center">
            <p>{ready.error} You have paid, and we send it to your inbox too.</p>
            <Button variant="outline" className={quiet} onClick={ready.retry}>
              Look again
            </Button>
          </div>
        )}
        {things && <Things things={things} link={link} className="mt-8" />}
        {things && customer && (
          <p className="mt-6 text-center">
            <Button variant="outline" className={quiet} onClick={() => go("customer")}>
              See all your orders
            </Button>
          </p>
        )}
      </div>
    )
  } else if (product) {
    body = (
      <Checkout
        {...{ appName, logo, product, fields, countries, start, words, heading, link, payment, paymentStatus, onPaymentRetry, onQuote, onPay, onCheck, termsHref, privacyHref, defaultProblem }}
        onPaid={(id) => {
          setOrderId(id)
          go("waiting")
        }}
      />
    )
  } else {
    body = (
      <div className="px-6 py-32 text-center">
        <h1 className="text-[20px] font-semibold">This is not for sale any more</h1>
        <p className="mt-2 text-ink-2">Ask {appName} if it comes back.</p>
      </div>
    )
  }

  return (
    <div ref={root} data-density="comfortable" className={cn(look, "min-h-svh bg-page text-[length:var(--fs-ui)] leading-5 text-ink", className)}>
      {body}
    </div>
  )
}

type LinkTo = (href: string) => { href: string; onClick: (event: React.MouseEvent) => void }
type Heading = React.RefObject<HTMLHeadingElement | null>

/* --------------------------------------------------------------- checkout */

function Checkout({
  appName,
  logo,
  product,
  fields,
  countries,
  start,
  words,
  heading,
  link,
  payment,
  paymentStatus,
  onPaymentRetry,
  onQuote,
  onPay,
  onCheck,
  termsHref,
  privacyHref,
  defaultProblem,
  onPaid,
}: Pick<GlacierCheckoutScreenProps, "logo" | "start" | "payment" | "paymentStatus" | "onPaymentRetry" | "onQuote" | "onPay" | "onCheck" | "termsHref" | "privacyHref" | "defaultProblem"> & {
  appName: string
  product: GlacierProduct
  fields: GlacierField[]
  countries: { code: string; name: string }[]
  words: Words
  heading: Heading
  link: LinkTo
  onPaid: (orderId: string) => void
}) {
  const { cash, day, every, currency } = words
  const { price, interval, trialDays } = product
  const [seats, setSeats] = React.useState(start?.seats ?? (price.kind === "seats" ? (price.min ?? 1) : 1))
  const [typed, setTyped] = React.useState(price.kind === "open" ? amountText(price.suggested, currency) : "")
  const amount = readAmount(typed, currency)
  const low = price.kind === "open" && !(typed.trim() && amount >= price.min)
  const [lowSaid, setLowSaid] = React.useState(false)
  const amountField = React.useRef<HTMLInputElement>(null)
  const [country, setCountry] = React.useState(start?.country ?? countries[0]?.code ?? "")
  const [business, setBusiness] = React.useState(start?.business ?? false)
  const [adding, setAdding] = React.useState(!!start?.coupon)
  const [code, setCode] = React.useState(start?.coupon ?? "")
  const [coupon, setCoupon] = React.useState(start?.coupon ?? "")
  const [picked, setPicked] = React.useState<Record<string, string | boolean>>({})
  const [missing, setMissing] = React.useState<string[]>([])
  const own = React.useId()

  const form = useFields({ email: start?.email ?? "", name: start?.name ?? "", postcode: start?.postcode ?? "", company: start?.company ?? "", taxId: start?.taxId ?? "", ...Object.fromEntries(fields.filter((f) => f.kind === "text").map((f) => [`field-${f.id}`, ""])) } as Record<string, string>, (v) => ({
    email: emailProblem(v.email),
    ...Object.fromEntries(fields.filter((f) => f.kind === "text").map((f) => [`field-${f.id}`, f.required && !v[`field-${f.id}`]?.trim() ? "Fill this in" : ""])),
    name: v.name.trim() ? "" : "Enter your name",
    postcode: v.postcode.trim() || price.kind === "free" ? "" : "Enter your postcode",
    company: !business || v.company.trim() ? "" : "Enter the name of the company",
  }))
  const choice: GlacierChoice = {
    seats,
    amount: price.kind === "open" && !low ? amount : undefined,
    country,
    postcode: form.values.postcode.trim(),
    business,
    taxId: business ? form.values.taxId.trim() : "",
    coupon,
  }
  const quote = useAnswer<GlacierQuote>(onQuote && !low ? JSON.stringify(choice) : "", () => onQuote?.(choice), "We couldn't work out the price.", 350)
  const sums = quote.data ?? quote.last
  const pay = usePay<GlacierOrder>({
    onPay: onPay as (order: GlacierOrder, payment: Payment) => Promise<PayAnswer>,
    onCheck,
    defaultProblem,
    onPriceChanged: quote.retry,
    onPaid: (_, answer) => onPaid((answer as { orderId?: string } | undefined)?.orderId ?? ""),
  })
  const locked = pay.busy || pay.state === "unknown"
  const free = price.kind === "free"
  /* A trial and a price by use need a card, even when nothing is due today. */
  const needsCard = !free || !!sums?.dueToday
  const big = price.kind === "free" ? "Free" : price.kind === "open" ? (low ? cash(price.min) : cash(amount)) : cash(price.amount)
  const verb = trialDays ? "Start the trial" : free ? "Get it" : interval ? "Subscribe" : "Pay"

  function send(event: React.FormEvent) {
    event.preventDefault()
    if (locked) return
    if (low) {
      setLowSaid(true)
      return amountField.current?.focus()
    }
    const absent = fields.filter((f) => f.required && f.kind !== "text" && !picked[f.id]).map((f) => f.id)
    setMissing(absent)
    if (!form.check()) return
    if (absent.length) return document.getElementById(`${own}-${absent[0]}`)?.focus()
    if (!quote.data || quote.data.taxIdError) return quote.data?.taxIdError ? document.getElementById(form.id("taxId"))?.focus() : undefined
    const { email, name, company } = form.values
    const answers = { ...picked, ...Object.fromEntries(fields.filter((f) => f.kind === "text").map((f) => [f.id, form.values[`field-${f.id}`]])) }
    void pay.pay({ ...choice, productId: product.id, email: email.trim(), name: name.trim(), company: business ? company.trim() : "", answers })
  }

  return (
    <form noValidate onSubmit={send} className="grid min-h-svh max-md:content-start md:grid-cols-2">
      <div className="bg-linear-to-br from-(--ice) to-(--ice-2) max-md:border-b max-md:border-line md:border-e md:border-line">
        <div className="mx-auto w-full max-w-[480px] px-8 py-14 max-md:px-4 max-md:py-6 md:sticky md:top-0 md:me-0 md:pe-14">
          <p className="flex items-center gap-2.5 font-medium">
            {logo} {appName}
          </p>
          <h1 ref={heading} tabIndex={-1} className="mt-10 text-[18px] leading-6 font-medium outline-none max-md:mt-5">
            {product.name}
          </h1>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-[44px] leading-[48px] font-semibold tracking-[-0.045em] tabular-nums max-md:text-[36px] max-md:leading-10">{big}</span>
            <span className="text-ink-2">
              {price.kind === "seats" ? "for each person" : price.kind === "open" ? "or more, you choose" : ""}
              {every(interval)}
            </span>
          </p>
          {(trialDays || product.offer) && (
            <p className="mt-3 flex flex-wrap gap-2">
              {trialDays && <span className="rounded-full bg-surface px-3 py-1 text-[13px] font-medium">Free for {trialDays} days</span>}
              {product.offer && <span className="rounded-full bg-brand px-3 py-1 text-[13px] font-medium text-brand-ink">{product.offer}</span>}
            </p>
          )}
          {product.summary && <p className="mt-4 text-[15px] leading-6 text-ink-2">{product.summary}</p>}
          {product.picture && <div className="mt-6 overflow-hidden rounded-(--card-radius) border border-line bg-surface max-md:hidden">{product.picture}</div>}
          {price.kind === "usage" && (
            <dl className="mt-6 rounded-(--card-radius) bg-surface px-4">
              {price.uses.map((use) => (
                <div key={use.label} className="flex justify-between gap-4 border-line py-3 not-first:border-t">
                  <dt className="text-ink-2">{use.label}</dt>
                  <dd className="tabular-nums">{use.price}</dd>
                </div>
              ))}
            </dl>
          )}
          {product.includes && (
            <>
              <Includes items={product.includes} className="mt-6 max-md:hidden" />
              <details className="mt-2 md:hidden">
                <summary className="-ms-1 flex h-10 w-fit cursor-pointer items-center rounded-[6px] px-1 underline underline-offset-4 focus-ring">What you get</summary>
                <Includes items={product.includes} className="pt-1 pb-2" />
              </details>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[480px] px-8 py-14 max-md:px-4 max-md:py-6 md:ms-0 md:ps-14">
        <fieldset disabled={locked} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
          <legend className="sr-only">Your details</legend>
          {price.kind === "seats" && (
            <NumberField id={`${own}-seats`} value={seats} min={price.min ?? 1} max={price.max ?? 500} disabled={locked} onValueChange={(next) => setSeats(next ?? price.min ?? 1)}>
              <FieldLabel htmlFor={`${own}-seats`}>People</FieldLabel>
              <NumberFieldGroup>
                <NumberFieldDecrement aria-label="One less" className="w-10" />
                <NumberFieldInput />
                <NumberFieldIncrement aria-label="One more" className="w-10" />
              </NumberFieldGroup>
            </NumberField>
          )}
          {price.kind === "open" && (
            <Field invalid={lowSaid && low}>
              <FieldLabel htmlFor={`${own}-amount`}>Your price</FieldLabel>
              <Input
                ref={amountField}
                id={`${own}-amount`}
                inputMode="decimal"
                autoComplete="off"
                value={typed}
                aria-invalid={(lowSaid && low) || undefined}
                aria-describedby={`${own}-low`}
                onChange={(event) => setTyped(event.target.value)}
                onBlur={() => setLowSaid(low)}
              />
              <p id={`${own}-low`} role={lowSaid && low ? "alert" : undefined} className={cn("text-[13px]", lowSaid && low ? "text-danger-ink" : "text-ink-2")}>
                {price.min ? `At least ${cash(price.min)}.` : "Nothing is fine too."}
              </p>
            </Field>
          )}
          <TextField form={form} name="email" label="Email" type="email" autoComplete="email" hint="What you buy goes here." />
          {fields.map((field) =>
            field.kind === "text" ? (
              <TextField key={field.id} form={form} name={`field-${field.id}`} label={field.required ? field.label : `${field.label} (optional)`} autoComplete="off" />
            ) : field.kind === "select" ? (
              <Field key={field.id} invalid={missing.includes(field.id) && !picked[field.id]}>
                <FieldLabel htmlFor={`${own}-${field.id}`}>{field.required ? field.label : `${field.label} (optional)`}</FieldLabel>
                <Select disabled={locked} value={(picked[field.id] as string) ?? ""} onValueChange={(value) => setPicked({ ...picked, [field.id]: value })}>
                  <SelectTrigger id={`${own}-${field.id}`} aria-invalid={(missing.includes(field.id) && !picked[field.id]) || undefined} className="w-full">
                    <SelectValue placeholder="Choose one" />
                  </SelectTrigger>
                  <SelectContent className={look}>
                    {field.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError>{missing.includes(field.id) && !picked[field.id] && "Choose one"}</FieldError>
              </Field>
            ) : (
              <div key={field.id}>
                <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                  <Checkbox id={`${own}-${field.id}`} checked={picked[field.id] === true} aria-invalid={(missing.includes(field.id) && !picked[field.id]) || undefined} onCheckedChange={(on) => setPicked({ ...picked, [field.id]: on === true })} />
                  {field.label}
                </label>
                <FieldError>{missing.includes(field.id) && !picked[field.id] && "Tick this to go on"}</FieldError>
              </div>
            )
          )}
          {needsCard && (
            <PaymentSlot status={paymentStatus} onRetry={onPaymentRetry}>
              {payment}
            </PaymentSlot>
          )}
          <TextField form={form} name="name" label={needsCard ? "Name on the card" : "Name"} autoComplete="name" />
          {!free && (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)_140px] gap-3">
                <Field>
                  <FieldLabel htmlFor={`${own}-country`}>Country</FieldLabel>
                  <Select disabled={locked} value={country} onValueChange={setCountry}>
                    <SelectTrigger id={`${own}-country`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className={look}>
                      {countries.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <TextField form={form} name="postcode" label="Postcode" autoComplete="postal-code" />
              </div>
              <label className="flex min-h-10 cursor-pointer items-center justify-between gap-4">
                I am buying for a company
                <Switch checked={business} onCheckedChange={setBusiness} />
              </label>
              {business && (
                <>
                  <TextField form={form} name="company" label="Company" autoComplete="organization" />
                  <Field invalid={!!quote.data?.taxIdError}>
                    <FieldLabel htmlFor={form.id("taxId")}>Tax ID (optional)</FieldLabel>
                    <Input id={form.id("taxId")} value={form.values.taxId} autoComplete="off" spellCheck={false} aria-invalid={!!quote.data?.taxIdError || undefined} aria-describedby={`${own}-tax`} onChange={(event) => form.set("taxId", event.target.value)} />
                    <FieldError id={`${own}-tax`}>{quote.data?.taxIdError}</FieldError>
                  </Field>
                </>
              )}
            </>
          )}
        </fieldset>

        <section aria-label="Sums" className="mt-6 border-t border-line pt-5">
          {quote.error && (
            <div role="alert" className="flex items-center justify-between gap-3 text-danger-ink">
              {quote.error}
              <Button type="button" variant="outline" className={quiet} onClick={quote.retry}>
                Try again
              </Button>
            </div>
          )}
          {!sums && !quote.error && !low && (
            <div role="status" aria-label="Working out the price" className="grid gap-3">
              <Skeleton className="h-5" />
              <Skeleton className="h-5" />
            </div>
          )}
          {sums && (
            <dl aria-busy={quote.loading} className={cn("grid gap-2.5 tabular-nums transition-opacity duration-150", quote.loading && "opacity-50")}>
              {sums.lines.map((line, n) => (
                <div key={n} className="flex justify-between gap-4 text-ink-2">
                  <dt>{line.label}</dt>
                  <dd>{cash(line.amount)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 pt-1 text-[16px] font-semibold">
                <dt>Due today</dt>
                <dd>{cash(sums.dueToday)}</dd>
              </div>
              {sums.later?.map((next) => (
                <div key={next.on} className="flex justify-between gap-4 text-ink-2">
                  <dt>From {day(next.on)}</dt>
                  <dd>
                    {cash(next.amount)}
                    {every(interval)}
                  </dd>
                </div>
              ))}
              {price.kind === "usage" && <p className="text-[13px] text-ink-2">What you use is added to the bill at the end of each month.</p>}
            </dl>
          )}
          {!free &&
            (adding ? (
              <div className="mt-4">
                <div className="flex gap-2">
                  <Input
                    aria-label="Discount code"
                    autoFocus={!start?.coupon}
                    autoComplete="off"
                    disabled={locked}
                    value={code}
                    aria-invalid={!!quote.data?.couponError || undefined}
                    aria-describedby={`${own}-coupon`}
                    onChange={(event) => setCode(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      event.preventDefault()
                      setCoupon(code.trim())
                    }}
                    className="min-w-0 flex-1"
                  />
                  <Button type="button" variant="outline" className={quiet} {...held(locked)} onClick={() => !locked && setCoupon(code.trim())}>
                    Use
                  </Button>
                </div>
                <p id={`${own}-coupon`} role="status" className={cn("mt-1.5 text-[13px]", quote.data?.couponError ? "text-danger-ink" : "text-ink-2")}>
                  {coupon && code.trim() === coupon ? (quote.data?.couponError ?? quote.data?.coupon) : ""}
                </p>
              </div>
            ) : (
              <button type="button" onClick={() => setAdding(true)} className="mt-2 -ms-1 h-10 cursor-pointer rounded-[6px] px-1 text-ink-2 underline underline-offset-4 focus-ring hover:text-ink">
                Add a discount code
              </button>
            ))}
        </section>

        <PaymentProblem pay={pay} className="mt-4" />
        {pay.state !== "unknown" && (
          <Button type="submit" className={cn(solid, "mt-5 h-11 w-full text-[15px]")} {...held(pay.busy || (!quote.data && !low))}>
            {pay.busy && <Spinner />}
            {pay.state === "confirming" ? "Approve it with your bank" : pay.busy ? "One moment" : sums?.dueToday ? `${verb}${interval ? " for" : ""} ${cash(sums.dueToday)}` : verb}
          </Button>
        )}
        <p className="mt-4 text-center text-[13px] leading-5 text-ink-2">
          {interval && sums?.later?.[0] ? `Your card is charged ${cash(sums.later[0].amount)} on ${day(sums.later[0].on)}, then each ${interval} until you cancel. ` : ""}
          {termsHref && (
            <a {...link(termsHref)} className="rounded-[4px] underline underline-offset-2 focus-ring hover:text-ink">
              Terms
            </a>
          )}
          {termsHref && privacyHref && " and "}
          {privacyHref && (
            <a {...link(privacyHref)} className="rounded-[4px] underline underline-offset-2 focus-ring hover:text-ink">
              privacy
            </a>
          )}
        </p>
      </div>
    </form>
  )
}

function Includes({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-2.5", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <CheckIcon play="none" className="mt-0.5 size-4 shrink-0 text-brand" /> {item}
        </li>
      ))}
    </ul>
  )
}

/* ----------------------------------------------------------- what they got */

function Things({ things, link, className }: { things: GlacierThing[]; link: LinkTo; className?: string }) {
  const id = React.useId()
  return (
    <ul className={cn(box, "overflow-hidden", className)}>
      {things.map((thing, n) => (
        <li key={n} className="flex min-h-16 items-center gap-3 border-line px-4 py-3 not-first:border-t">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-(--ice) text-brand [&_svg]:size-4">
            {thing.kind === "key" ? <KeyIcon play="none" /> : thing.kind === "file" ? <FileIcon play="none" /> : <UsersIcon play="none" />}
          </span>
          <span className="min-w-0 flex-1">
            <span id={`${id}-${n}`} className="block font-medium">{thing.label}</span>
            {thing.kind === "key" && <code className="block text-[13px] break-all text-ink-2 [font-family:'Geist_Mono_Variable',monospace] select-all">{thing.value}</code>}
            {thing.kind === "file" && thing.size && <span className="block text-[13px] text-ink-2">{thing.size}</span>}
          </span>
          {thing.kind === "key" ? (
            <CopyButton variant="outline" size="default" value={thing.value} aria-describedby={`${id}-${n}`} className={cn(quiet, "text-ink")}>
              Copy
            </CopyButton>
          ) : (
            <Button asChild variant="outline" className={quiet}>
              <a {...link(thing.href)} aria-label={`${thing.kind === "file" ? "Download" : "Open"} ${thing.label}`}>
                {thing.kind === "file" ? <DownloadIcon /> : <ArrowUpRightIcon />} {thing.kind === "file" ? "Download" : "Open"}
              </a>
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ---------------------------------------------------------- customer page */

function Customer({
  customer,
  words,
  heading,
  appName,
  logo,
  link,
  currency,
  locale,
  payment,
  paymentStatus,
  onPaymentRetry,
  onCheck,
  onChangeQuote,
  onChange,
  onSettle,
  onCancel,
  onResume,
  onInvoice,
}: Pick<GlacierCheckoutScreenProps, "logo" | "payment" | "paymentStatus" | "onPaymentRetry" | "onCheck" | "onChangeQuote" | "onChange" | "onSettle" | "onCancel" | "onResume" | "onInvoice"> & { customer: GlacierCustomer; words: Words; heading: Heading; appName: string; link: LinkTo; currency: string; locale: string }) {
  const { cash, day, every } = words
  const own = React.useId()
  const saves = useSaves()
  const busy = saves.busy !== ""
  const [subs, setSubs] = useFollowed(customer.subscriptions, busy)
  const [said, setSaid] = useNotice()
  const [open, setOpen] = React.useState("")
  const [changing, setChanging] = React.useState<{ sub: GlacierSubscription; optionId: string } | null>(null)
  const [settling, setSettling] = React.useState<GlacierSubscription | null>(null)
  const [leaving, setLeaving] = React.useState<GlacierSubscription | null>(null)
  const [billing, setBilling] = React.useState<GlacierPastOrder | null>(null)
  const put = (next: GlacierSubscription) => setSubs((list) => list.map((s) => (s.id === next.id ? next : s)))
  const option = changing?.sub.options?.find((o) => o.id === changing.optionId)

  return (
    <div className="mx-auto max-w-[720px] px-6 py-14 max-sm:px-4 max-sm:py-6">
      <header className="flex items-center gap-2.5 font-medium">
        {logo} {appName}
        <span className="ms-auto truncate font-normal text-ink-2">{customer.email}</span>
      </header>
      <h1 ref={heading} tabIndex={-1} className="mt-10 text-[28px] leading-9 font-semibold tracking-[-0.03em] outline-none max-sm:mt-6">
        Your orders
      </h1>
      {subs.length > 0 && (
        <section aria-labelledby="glacier-subs" className="mt-8">
          <h2 id="glacier-subs" className="mb-3 font-medium">
            Subscriptions
          </h2>
          <ul className="grid gap-3">
            {subs.map((sub) => (
              <li key={sub.id} className={cn(box, "p-4")}>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <div className="min-w-0 flex-1 basis-52">
                    <h3 className="font-medium">
                      {sub.name}
                      {sub.status !== "active" && <span className={cn("ms-2 rounded-full px-2 py-0.5 text-[12px]", sub.status === "past-due" ? "bg-danger/12 text-danger-ink" : "bg-(--ice)")}>{{ trial: "On trial", ending: "Ending", "past-due": "Not paid" }[sub.status]}</span>}
                    </h3>
                    <p className="mt-0.5 text-ink-2">
                      {sub.status === "past-due" ? `The last bill${sub.owed ? ` of ${cash(sub.owed)}` : ""} was not paid. It stops on ${day(sub.on)}.` : sub.status === "ending" ? `Yours until ${day(sub.on)}. Nothing more is charged.` : `${cash(sub.amount)}${every(sub.interval)}, next on ${day(sub.on)}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {sub.status === "ending"
                      ? onResume && (
                          <Button
                            className={solid}
                            {...held(busy)}
                            onClick={async () => {
                              if (!(await saves.save(sub.id, () => onResume(sub.id), "We couldn't bring it back. Try again."))) return
                              put({ ...sub, status: "active" })
                              setSaid(`${sub.name} goes on.`)
                            }}
                          >
                            {saves.busy === sub.id && <Spinner />} Keep it
                          </Button>
                        )
                      : (
                          <>
                            {sub.status === "past-due" && !!sub.owed && onSettle && (
                              <Button className={solid} onClick={() => setSettling(sub)}>
                                Pay {cash(sub.owed)}
                              </Button>
                            )}
                            {sub.status !== "past-due" && sub.options && sub.options.length > 0 && onChange && onChangeQuote && (
                              <Select value="" onValueChange={(optionId) => setChanging({ sub, optionId })}>
                                <SelectTrigger id={`${own}-${sub.id}`} aria-label={`Change ${sub.name}`} className="h-10">
                                  <SelectValue placeholder="Change" />
                                </SelectTrigger>
                                <SelectContent className={look}>
                                  {sub.options.map((o) => (
                                    <SelectItem key={o.id} value={o.id}>
                                      {o.name}, {cash(o.amount)}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                            {onCancel && (
                              <Button variant="outline" className={quiet} aria-label={`Cancel ${sub.name}`} onClick={() => (saves.clear(), setLeaving(sub))}>
                                Cancel
                              </Button>
                            )}
                          </>
                        )}
                  </div>
                </div>
                {!leaving && saves.problem(sub.id) && (
                  <p role="alert" className="mt-3 text-danger-ink">
                    {saves.problem(sub.id)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="glacier-orders" className="mt-8">
        <h2 id="glacier-orders" className="mb-3 font-medium">
          Orders
        </h2>
        {customer.orders.length === 0 && <p className={cn(box, "p-6 text-ink-2")}>You have not bought anything yet.</p>}
        <ul className={cn(box, "overflow-hidden", customer.orders.length === 0 && "hidden")}>
          {customer.orders.map((order) => (
            <li key={order.id} className="border-line not-first:border-t">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                <div className="min-w-0 flex-1 basis-40">
                  <h3 className="font-medium">{order.name}</h3>
                  <p className="mt-0.5 text-ink-2 tabular-nums">
                    {day(order.date)}, {order.amount ? cash(order.amount) : "free"}
                    {order.status === "refunded" && ", given back"}
                  </p>
                </div>
                <div className="flex gap-2">
                  {onInvoice && order.amount > 0 && (
                    <Button variant="outline" className={quiet} aria-label={`Invoice for ${order.name}`} onClick={() => (saves.clear(), setBilling(order))}>
                      Invoice
                    </Button>
                  )}
                  {order.things && order.things.length > 0 && (
                    <Button variant="outline" className={quiet} aria-expanded={open === order.id} aria-label={`What you got with ${order.name}`} onClick={() => setOpen(open === order.id ? "" : order.id)}>
                      {open === order.id ? "Close" : "Open"}
                    </Button>
                  )}
                </div>
              </div>
              {open === order.id && order.things && <Things things={order.things} link={link} className="rounded-none border-x-0 border-b-0 bg-fill" />}
            </li>
          ))}
        </ul>
      </section>
      <p role="status" className={cn("pointer-events-none fixed inset-x-4 bottom-5 z-20 mx-auto w-fit rounded-[9px] bg-ink px-4 py-2.5 text-page shadow-(--elev-pop)", !said && "sr-only")}>
        {said}
      </p>

      {changing && option && (
        <PayDialog
          title={`Change to ${option.name}`}
          description={(quote) => (quote?.startsOn ? `It starts on ${day(quote.startsOn)}. You keep what you have until then.` : "It starts as soon as it is paid.")}
          ways={customer.cards}
          onQuote={() => onChangeQuote?.(changing.sub.id, option.id)}
          order={(cardId): GlacierChange => ({ subscriptionId: changing.sub.id, optionId: option.id, cardId })}
          onPay={onChange}
          every={`a ${changing.sub.interval}`}
          confirmLabel="Confirm the change"
          {...{ onCheck, payment, paymentStatus, onPaymentRetry, currency, locale }}
          className={look}
          payClassName={solid}
          closeClassName={quiet}
          onClose={() => setChanging(null)}
          onCloseAutoFocus={(event) => {
            /* The menu that opened this is gone, so go back to its button. */
            event.preventDefault()
            document.getElementById(`${own}-${changing.sub.id}`)?.focus()
          }}
          onPaid={(answer, quote) => {
            const next = (answer as { subscription?: GlacierSubscription } | undefined)?.subscription
            if (next) put(next)
            setSaid(quote?.startsOn ? `${option.name} starts on ${day(quote.startsOn)}.` : `You have ${option.name} now.`)
            setChanging(null)
          }}
        />
      )}
      {settling && (
        <PayDialog
          title={`Pay for ${settling.name}`}
          description="Then it goes on as before."
          quote={{ lines: [], dueToday: settling.owed ?? 0 }}
          ways={customer.cards}
          order={(cardId): GlacierBill => ({ subscriptionId: settling.id, cardId })}
          onPay={onSettle}
          {...{ onCheck, payment, paymentStatus, onPaymentRetry, currency, locale }}
          className={look}
          payClassName={solid}
          closeClassName={quiet}
          onClose={() => setSettling(null)}
          onPaid={(answer) => {
            const next = (answer as { subscription?: GlacierSubscription } | undefined)?.subscription
            put(next ?? { ...settling, status: "active", owed: undefined })
            setSaid("Paid. Thank you.")
            setSettling(null)
          }}
        />
      )}
      <Dialog open={!!leaving} onOpenChange={(next) => !next && !busy && setLeaving(null)}>
        <DialogContent data-density="comfortable" className={look}>
          <DialogHeader>
            <DialogTitle>Cancel {leaving?.name}?</DialogTitle>
            <DialogDescription>It is yours until {day(leaving?.on)}. Nothing more is charged, and what you downloaded stays yours.</DialogDescription>
          </DialogHeader>
          {leaving && saves.problem(leaving.id) && (
            <p role="alert" className="text-danger-ink">
              {saves.problem(leaving.id)}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" className={quiet} {...held(busy)} onClick={() => setLeaving(null)}>
              Keep it
            </Button>
            <Button
              className={solid}
              {...held(busy)}
              onClick={async () => {
                if (!leaving || !(await saves.save(leaving.id, () => onCancel!(leaving.id), "We couldn't cancel. Nothing has changed, so try again."))) return
                put({ ...leaving, status: "ending" })
                setSaid(`Cancelled. It is yours until ${day(leaving.on)}.`)
                setLeaving(null)
              }}
            >
              {busy && <Spinner />} Cancel it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {billing && onInvoice && (
        <Invoice
          order={billing}
          saves={saves}
          onClose={() => setBilling(null)}
          onSave={async (details) => {
            if (!(await saves.save("invoice", () => onInvoice(billing.id, details), "We couldn't make the invoice."))) return
            setBilling(null)
            setSaid("Your invoice is ready.")
          }}
        />
      )}
    </div>
  )
}

function Invoice({ order, saves, onSave, onClose }: { order: GlacierPastOrder; saves: ReturnType<typeof useSaves>; onSave: (details: { name: string; address: string; taxId: string }) => Promise<void>; onClose: () => void }) {
  const busy = saves.busy !== ""
  const form = useFields({ name: "", address: "", taxId: "" }, (v) => ({ name: v.name.trim() ? "" : "Enter a name for the invoice", address: v.address.trim() ? "" : "Enter the address" }))
  return (
    <Dialog open onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent data-density="comfortable" className={look}>
        <form
          noValidate
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            if (!busy && form.check()) void onSave(form.values)
          }}
        >
          <DialogHeader>
            <DialogTitle>Invoice for {order.name}</DialogTitle>
            <DialogDescription>These details are printed on it. They can&apos;t be changed after.</DialogDescription>
          </DialogHeader>
          <TextField form={form} name="name" label="Name or company" autoComplete="organization" />
          <TextField form={form} name="address" label="Address" autoComplete="street-address" />
          <TextField form={form} name="taxId" label="Tax ID (optional)" autoComplete="off" />
          {saves.problem("invoice") && (
            <p role="alert" className="text-danger-ink">
              {saves.problem("invoice")}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" className={quiet} {...held(busy)} onClick={onClose}>
              Go back
            </Button>
            <Button type="submit" className={solid} {...held(busy)}>
              {busy && <Spinner />} Make the invoice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export { GlacierCheckoutScreen }
export type { GlacierBill, GlacierChange, GlacierCheckoutScreenProps, GlacierChoice, GlacierCustomer, GlacierField, GlacierOrder, GlacierPastOrder, GlacierPrice, GlacierProduct, GlacierQuote, GlacierSubscription, GlacierThing, GlacierView }

"use client"

import * as React from "react"
import "@fontsource-variable/hanken-grotesk"

import { useAnswer, useArrived, useNextFocus, usePages, useSaves } from "@/lib/block-hooks"
import { followLink, held, money, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import type { PayWay } from "@/components/blocks/pay-dialog"
import { PaymentProblem, PaymentSlot, usePay, type PayAnswer, type Payment, type PaymentLook, type PayProblemKind } from "@/components/blocks/payment-slot"
import { emailProblem, TextField, useFields } from "@/components/blocks/text-fields"
import { CheckIcon } from "@/components/icons/check"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { LockIcon } from "@/components/icons/lock"
import { StoreIcon } from "@/components/icons/store"
import { TriangleAlertIcon } from "@/components/icons/triangle-alert"
import { TruckIcon } from "@/components/icons/truck"
import { XIcon } from "@/components/icons/x"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

/*
 * The checkout of a clothes shop, in four steps on one page: contact, delivery,
 * payment and review. A finished step folds to one line with Edit, and the next
 * one opens where it stands, so the page does not jump.
 *
 * The step with the card fields stays on the page while it is folded, because a
 * payment provider needs its own fields there to finish a payment.
 *
 * The look is this screen's own. Change the colours here. --brand is the denim
 * blue of the one strong button.
 */
const look = cn(
  "[font-family:'Hanken_Grotesk_Variable',system-ui,sans-serif] tracking-[-0.006em]",
  "[--page:#f7f7f5] [--surface:#ffffff] [--field:#ffffff] [--fill:#efefec] [--hover:#f1f1ee] [--raised:#ffffff] [--wash:#e9ecf6]",
  "[--ink:#17181c] [--ink-2:#565861] [--ink-3:#676973] [--line:#dfdfda] [--line-field:#85868d] [--edge:#85868d]",
  "[--brand:#2c3f8f] [--brand-ink:#ffffff] [--focus:#2c3f8f] [--danger:#bd3a2b] [--danger-ink:#a02c1f]",
  "[--elev-card:0_0_#0000] [--elev-raised:0_0_#0000] [--elev-pop:0_12px_32px_-8px_rgb(23_24_28/0.25)]",
  "dark:[--page:#121316] dark:[--surface:#1a1b20] dark:[--field:#16171b] dark:[--fill:#25262c] dark:[--hover:#22232a] dark:[--raised:#3a3b44] dark:[--wash:#232a45]",
  "dark:[--ink:#f1f1ee] dark:[--ink-2:#b0b1b8] dark:[--ink-3:#9899a2] dark:[--line:#2d2e35] dark:[--line-field:#74757f] dark:[--edge:#74757f]",
  "dark:[--brand:#a9b8f5] dark:[--brand-ink:#10163a] dark:[--focus:#a9b8f5] dark:[--danger:#ee7363] dark:[--danger-ink:#ff9f92] dark:[--elev-pop:0_12px_32px_-8px_rgb(0_0_0/0.7)]",
  "[--radius:0px] [--card-radius:0px] [--control:48px] [--fs-ui:15px]"
)

const solid = "h-13 rounded-none bg-brand px-8 text-[14px] font-semibold tracking-[0.06em] text-brand-ink uppercase hover:bg-brand/90"
const quiet = "h-12 rounded-none border-line-field px-5 font-medium shadow-none"
const textButton = "-mx-1 h-10 cursor-pointer px-1 underline underline-offset-4 focus-ring hover:decoration-2 disabled:cursor-default disabled:opacity-50"

/* ------------------------------------------------------------------ types */

type StitchView = "checkout" | "placed"
type StitchStep = "contact" | "delivery" | "payment" | "review"

type StitchItem = {
  id: string
  name: string
  colour?: string
  size: string
  /** The other sizes, and how many of each are left. */
  sizes?: { size: string; left: number }[]
  quantity: number
  /** For one. */
  price: number
  /** What it cost before. */
  was?: number
  picture?: React.ReactNode
}
type StitchAddress = { name: string; street: string; city: string; postcode: string; country: string }
type StitchMethod = { id: string; label: string; note?: string; price: number }
type StitchShop = { id: string; name: string; address: string; hours: string; /** When it is ready. */ ready: string }
type StitchWay = { id: string; label: string; note: string }
type StitchAccount = { name: string; email: string; addresses?: (StitchAddress & { id: string; label?: string })[]; cards?: PayWay[] }

type StitchDelivery = { kind: "deliver"; country: string; postcode: string; methodId?: string } | { kind: "pickup"; shopId?: string }
type StitchChoice = { items: { id: string; size: string; quantity: number }[]; delivery?: StitchDelivery; promo: string; giftCards: string[] }
type StitchQuote = {
  subtotal: number
  /** What a promo code takes off, below zero. */
  promo?: { label: string; amount: number }
  promoError?: string
  /** Leave it out until there is a delivery. */
  delivery?: number
  tax?: number
  giftCards?: { code: string; /** What it pays. */ amount: number; left: number }[]
  giftCardError?: string
  /** What is left for the card. */
  total: number
}
type StitchOrder = StitchChoice & { email: string; phone: string; address?: StitchAddress; giftMessage?: string; /** A saved card, one of your ways, "new", or "" when gift cards pay for all of it. */ payWith: string }
type StitchField = "email" | "phone" | "name" | "street" | "city" | "postcode"
/** `at` names the field that has to change. The step with it opens again. */
type StitchAnswer = PayAnswer | { orderId: string } | { error: string; at: StitchField }

type StitchCheckoutScreenProps = {
  appName?: string
  logo?: React.ReactNode
  items?: StitchItem[]
  /** Leave it out for a guest. */
  account?: StitchAccount
  countries?: { code: string; name: string }[]
  shops?: StitchShop[]
  /** Other ways to pay than a card. */
  ways?: StitchWay[]
  start?: Partial<StitchAddress & { email: string; phone: string; promo: string; giftCards: string[]; methodId: string; shopId: string; pickup: boolean }>
  /** What you promise about sending things back. */
  returns?: string
  currency?: string
  locale?: string
  payment?: React.ReactNode | ((look: PaymentLook) => React.ReactNode)
  paymentStatus?: "loading" | "ready" | "failed"
  onPaymentRetry?: () => void
  onSignIn?: () => void
  /** The days a parcel can come, for a country and a postcode. */
  onMethods?: (to: { country: string; postcode: string }) => Promise<StitchMethod[] | { error: string }>
  onQuote?: (choice: StitchChoice) => Promise<StitchQuote | { error: string }>
  onPlace?: (order: StitchOrder, payment: Payment) => Promise<StitchAnswer> | StitchAnswer
  onCheck?: (key: string) => PayAnswer | Promise<PayAnswer>
  /** Runs when the size, the number or the bag changes. */
  onItemsChange?: (items: { id: string; size: string; quantity: number }[]) => void
  /** Make an account from the order. */
  onCreateAccount?: (password: string) => SaveAnswer | Promise<SaveAnswer>
  onNavigate?: (href: string) => void
  shopHref?: string
  /** After the order, such as "/orders/". The number is put behind it. */
  orderHref?: string
  loading?: boolean
  error?: string
  onRetry?: () => void
  defaultView?: StitchView
  defaultStep?: StitchStep
  defaultOrderId?: string
  defaultProblem?: PayProblemKind
  onStepChange?: (step: StitchStep) => void
  className?: string
}

const NONE: never[] = []
const STEPS: StitchStep[] = ["contact", "delivery", "payment", "review"]
const TITLES: Record<StitchStep, string> = { contact: "Contact", delivery: "Delivery", payment: "Payment", review: "Review" }
const NAMES: Record<StitchField, string> = { email: "Email", phone: "Phone", name: "Full name", street: "Address", city: "City", postcode: "Postcode" }
const COUNTRIES = [
  ["AU", "Australia"],
  ["CA", "Canada"],
  ["FR", "France"],
  ["DE", "Germany"],
  ["JP", "Japan"],
  ["NL", "Netherlands"],
  ["PH", "Philippines"],
  ["ES", "Spain"],
  ["GB", "United Kingdom"],
  ["US", "United States"],
].map(([code, name]) => ({ code, name }))

/* ----------------------------------------------------------------- screen */

/** The state starts from the data, so it starts again once that is there. */
function StitchCheckoutScreen(props: StitchCheckoutScreenProps) {
  const arrived = useArrived(!props.loading && !props.error)
  return <StitchCheckout key={String(arrived)} {...props} />
}

function StitchCheckout({
  appName = "Acme",
  logo,
  items: given = NONE,
  account,
  countries = COUNTRIES,
  shops = NONE,
  ways = NONE,
  start,
  returns = "Send anything back within 30 days, for free.",
  currency = "USD",
  locale = "en-US",
  payment,
  paymentStatus,
  onPaymentRetry,
  onSignIn,
  onMethods,
  onQuote,
  onPlace,
  onCheck,
  onItemsChange,
  onCreateAccount,
  onNavigate,
  shopHref,
  orderHref,
  loading = false,
  error,
  onRetry,
  defaultView = "checkout",
  defaultStep = "contact",
  defaultOrderId = "",
  defaultProblem,
  onStepChange,
  className,
}: StitchCheckoutScreenProps) {
  const root = useNextFocus<HTMLDivElement>()
  const own = React.useId()
  const { page, go, heading } = usePages<StitchView>(defaultView)
  const [step, setStep] = React.useState<StitchStep>(defaultStep)
  const [items, setItems] = React.useState(given)
  const [orderId, setOrderId] = React.useState(defaultOrderId)
  const [bagOpen, setBagOpen] = React.useState(false)
  const [said, setSaid] = React.useState("")

  const saved = account?.addresses ?? NONE
  const [addressId, setAddressId] = React.useState(saved[0]?.id ?? "new")
  const [pickup, setPickup] = React.useState(start?.pickup ?? false)
  const [country, setCountry] = React.useState(start?.country ?? countries.find((c) => c.code === "US")?.code ?? countries[0]?.code ?? "")
  const [methodId, setMethodId] = React.useState(start?.methodId ?? "")
  const [shopId, setShopId] = React.useState(start?.shopId ?? "")
  const [picking, setPicking] = React.useState("")
  const [isGift, setIsGift] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [promo, setPromo] = React.useState(start?.promo ?? "")
  const [giftCards, setGiftCards] = React.useState(start?.giftCards ?? NONE)
  const [giftCode, setGiftCode] = React.useState("")
  const [payWith, setPayWith] = React.useState(account?.cards?.[0]?.id ?? "new")
  const [tried, setTried] = React.useState(false)
  const typing = !pickup && addressId === "new"

  const form = useFields(
    { email: account?.email ?? start?.email ?? "", phone: start?.phone ?? "", name: account?.name ?? start?.name ?? "", street: start?.street ?? "", city: start?.city ?? "", postcode: start?.postcode ?? "" } as Record<StitchField, string>,
    (v): Partial<Record<StitchField, string>> => {
      if (step === "contact") return { email: emailProblem(v.email), phone: !v.phone.trim() || v.phone.replace(/\D/g, "").length > 6 ? "" : "That phone number is not complete" }
      if (step !== "delivery") return {}
      const name = v.name.trim() ? "" : "Enter your full name"
      if (pickup) return { name }
      if (!typing) return {}
      return { name, street: v.street.trim() ? "" : "Enter your address", postcode: v.postcode.trim() ? "" : "Enter your postcode", city: v.city.trim() ? "" : "Enter your city" }
    }
  )
  const known = saved.find((a) => a.id === addressId)
  const address: StitchAddress = known ?? { name: form.values.name.trim(), street: form.values.street.trim(), city: form.values.city.trim(), postcode: form.values.postcode.trim(), country }
  const to = { country: address.country, postcode: address.postcode }
  const methods = useAnswer<StitchMethod[]>(!pickup && to.postcode ? JSON.stringify(to) : "", () => onMethods?.(to), "We couldn't get the delivery days.", 400)
  const method = methods.data?.find((m) => m.id === methodId)
  const looking = step === "delivery" && !pickup && !!to.postcode && methods.loading
  const shop = shops.find((s) => s.id === shopId)

  const choice: StitchChoice = {
    items: items.map(({ id, size, quantity }) => ({ id, size, quantity })),
    delivery: pickup ? { kind: "pickup", shopId: shop?.id } : to.postcode ? { kind: "deliver", ...to, methodId: method?.id } : undefined,
    promo,
    giftCards,
  }
  const quote = useAnswer<StitchQuote>(items.length ? JSON.stringify(choice) : "", () => onQuote?.(choice), "We couldn't work out the total.", 250)
  const sums = quote.data ?? quote.last
  const covered = !!sums?.giftCards?.length && sums.total === 0

  const pay = usePay<StitchOrder>({
    onPay: async (order: StitchOrder, payment: Payment) => {
      const answer = await onPlace?.(order, payment)
      const back = answer as { error: string; at?: StitchField } | undefined
      const at = back?.at
      if (back && at) {
        /* The step with the field opens again, and the field says why. */
        if (!["email", "phone"].includes(at) && !pickup && known) {
          setAddressId("new")
          setCountry(known.country)
          for (const name of ["name", "street", "city", "postcode"] as const) form.set(name, known[name])
        }
        move(["email", "phone"].includes(at) ? "contact" : "delivery", false)
        setTried(true)
        setTimeout(() => form.fail({ [at]: back.error }))
      }
      return answer as PayAnswer
    },
    onCheck,
    defaultProblem,
    onPriceChanged: quote.retry,
    onPaid: (_, answer) => {
      setOrderId((answer as { orderId?: string } | undefined)?.orderId ?? "")
      go("placed")
    },
  })
  const locked = pay.busy || pay.state === "unknown"

  /* Keeps the step that opens where it stood on the page, and gives its title the focus. */
  const from = React.useRef<{ step: StitchStep; top: number; focus: boolean } | null>(null)
  const move = (next: StitchStep, focus = true) => {
    from.current = { step: next, top: document.getElementById(`${own}-${next}`)?.getBoundingClientRect().top ?? 0, focus }
    setTried(false)
    setPicking("")
    setStep(next)
    onStepChange?.(next)
  }
  React.useLayoutEffect(() => {
    const was = from.current
    const title = was && document.getElementById(`${own}-${was.step}`)
    from.current = null
    if (!was || !title) return
    const jump = title.getBoundingClientRect().top - Math.max(24, was.top)
    if (jump < 0) window.scrollBy(0, jump)
    if (was.focus) title.focus({ preventScroll: true })
    title.scrollIntoView({ block: "nearest" })
  }, [step, own])

  const cash = (amount: number) => money(amount, currency, { locale, ...(amount % 100 === 0 && { minimumFractionDigits: 0 }) })
  const link = (href: string) => ({ href, onClick: (event: React.MouseEvent) => followLink(event, href, onNavigate) })
  const change = (next: StitchItem[]) => {
    setItems(next)
    onItemsChange?.(next.map(({ id, size, quantity }) => ({ id, size, quantity })))
  }
  const problems = (Object.keys(form.errors) as StitchField[]).filter((name) => form.errors[name])
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code
  const card = account?.cards?.find((c) => c.id === payWith)
  const done = (at: StitchStep) => STEPS.indexOf(at) < STEPS.indexOf(step)

  function next(event: React.FormEvent) {
    event.preventDefault()
    if (step === "review") return place()
    if (locked || looking) return
    setPicking("")
    setTried(true)
    if (!form.check()) return
    if (step === "delivery") {
      if (pickup ? !shop : !method) {
        if (!pickup && !methods.data) return
        setPicking(pickup ? "Choose a shop" : "Choose a delivery day")
        document.getElementById(`${own}-days`)?.querySelector<HTMLElement>("[role=radio]")?.focus()
        return
      }
    }
    pay.clear()
    move(STEPS[STEPS.indexOf(step) + 1])
  }
  const place = () => {
    if (locked || quote.data?.delivery === undefined) return
    void pay.pay({
      ...choice,
      email: form.values.email.trim(),
      phone: form.values.phone.trim(),
      address: pickup ? undefined : address,
      giftMessage: isGift ? message.trim() : undefined,
      payWith: covered ? "" : payWith,
    })
  }
  const addGiftCard = () => {
    const code = giftCode.replace(/\s+/g, "").toUpperCase()
    if (!code || locked) return
    if (!giftCards.includes(code)) setGiftCards([...giftCards, code])
    setGiftCode("")
  }

  const summary: Record<StitchStep, React.ReactNode> = {
    contact: [form.values.email.trim(), form.values.phone.trim()].filter(Boolean).join(", "),
    delivery: pickup ? `Pick up at ${shop?.name ?? "a shop"}, ${shop?.ready ?? ""}` : `${[address.name, address.street, `${address.postcode} ${address.city}`, countryName(address.country)].join(", ")}. ${method?.label ?? ""}`,
    payment: covered ? "Paid with your gift card" : card ? `${card.brand} ending ${card.last4}` : (ways.find((w) => w.id === payWith)?.label ?? "A new card"),
    review: "",
  }
  const alarm = tried && problems.length > 1 && (
    <div role="alert" className="mb-6 border-s-4 border-danger bg-danger/8 p-4">
      <p className="font-semibold">{problems.length} things to look at</p>
      <ul className="mt-1">
        {problems.map((name) => (
          <li key={name}>
            <button type="button" className={cn(textButton, "h-auto min-h-8 text-start max-md:min-h-10")} onClick={() => document.getElementById(form.id(name))?.focus()}>
              {NAMES[name]}: {form.errors[name]}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
  const onward = (
    <Button type="submit" className={cn(solid, "mt-7 max-sm:w-full")} {...held(looking)}>
      {looking && <Spinner />}
      Continue
    </Button>
  )

  const bodies: Record<StitchStep, React.ReactNode> = {
    contact: (
      <>
        {!account && onSignIn && (
          <p className="mb-5 flex flex-wrap items-center gap-x-2 text-ink-2">
            Have an account?
            <button type="button" onClick={onSignIn} className={cn(textButton, "text-ink")}>
              Sign in
            </button>
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <TextField form={form} name="email" label="Email" type="email" autoComplete="email" hint="For the receipt, and news about your parcel." />
          <TextField form={form} name="phone" label="Phone (optional)" type="tel" autoComplete="tel" hint="Only for the driver." />
        </div>
        {onward}
      </>
    ),
    delivery: (
      <>
        {shops.length > 0 && (
          <RadioGroup
            aria-label="How you get it"
            orientation="horizontal"
            value={pickup ? "pickup" : "deliver"}
            onValueChange={(value) => {
              setPickup(value === "pickup")
              setPicking("")
            }}
            className="mb-6 data-[orientation=horizontal]:flex-nowrap data-[orientation=horizontal]:gap-0"
          >
            {[
              { id: "deliver", label: "Deliver it", icon: <TruckIcon play="none" /> },
              { id: "pickup", label: "Pick it up", icon: <StoreIcon play="none" /> },
            ].map((kind) => (
              <label
                key={kind.id}
                className="relative -ms-px flex h-13 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2.5 border border-line-field font-medium first:ms-0 hover:bg-hover has-[[data-state=checked]]:z-10 has-[[data-state=checked]]:bg-(--wash) has-[[data-state=checked]]:inset-ring has-[[data-state=checked]]:inset-ring-brand [&_svg]:size-4.5"
              >
                <RadioGroupItem value={kind.id} aria-label={kind.label} className="absolute inset-0 z-10 size-full rounded-none border-0 bg-transparent shadow-none enabled:active:scale-100 aria-checked:bg-transparent [&>span]:hidden" />
                {kind.icon}
                <span aria-hidden>{kind.label}</span>
              </label>
            ))}
          </RadioGroup>
        )}
        {pickup ? (
          <>
            <TextField form={form} name="name" label="Full name" autoComplete="name" hint="Whoever picks it up shows the email we send." />
            <Rows id={`${own}-days`} label="Shop" value={shopId} error={picking} onChange={(id) => (setShopId(id), setPicking(""))}>
              {shops.map((s) => (
                <Row key={s.id} id={s.id} title={s.name} end="Free" note={`${s.address}. ${s.hours}`}>
                  <p className="font-medium">Ready {s.ready}</p>
                </Row>
              ))}
            </Rows>
          </>
        ) : (
          <>
            {saved.length > 0 && (
              <Rows label="Send it to" value={addressId} onChange={setAddressId} className="mt-0 mb-6">
                {saved.map((a) => (
                  <Row key={a.id} id={a.id} title={a.label ?? a.name} note={`${a.street}, ${a.postcode} ${a.city}, ${countryName(a.country)}`} />
                ))}
                <Row id="new" title="Another address" />
              </Rows>
            )}
            {typing && (
              <div className="grid grid-cols-2 gap-5">
                <TextField form={form} name="name" label="Full name" autoComplete="name" className="col-span-2" />
                <TextField form={form} name="street" label="Address" autoComplete="street-address" className="col-span-2" />
                <TextField form={form} name="postcode" label="Postcode" autoComplete="postal-code" />
                <TextField form={form} name="city" label="City" autoComplete="address-level2" />
                <Field className="col-span-2">
                  <FieldLabel htmlFor={`${own}-country`}>Country</FieldLabel>
                  <Select value={country} onValueChange={setCountry}>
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
              </div>
            )}
            {!to.postcode ? (
              <p className="mt-6 text-ink-2">The delivery days show once we have your postcode.</p>
            ) : methods.error ? (
              <div role="alert" className="mt-6 flex flex-wrap items-center gap-3 text-danger-ink">
                {methods.error}
                <Button type="button" variant="outline" className={quiet} onClick={methods.retry}>
                  Try again
                </Button>
              </div>
            ) : !methods.data ? (
              <div role="status" aria-label="Looking up the delivery days" className="mt-6 grid gap-2">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            ) : methods.data.length ? (
              <Rows id={`${own}-days`} label="Delivery day" value={method?.id ?? ""} error={picking} onChange={(id) => (setMethodId(id), setPicking(""))}>
                {methods.data.map((m) => (
                  <Row key={m.id} id={m.id} title={m.label} note={m.note} end={m.price ? cash(m.price) : "Free"} />
                ))}
              </Rows>
            ) : (
              <p role="alert" className="mt-6 text-danger-ink">
                We don&apos;t deliver there yet.{shops.length > 0 && " You can pick it up at a shop."}
              </p>
            )}
          </>
        )}
        <label className="mt-6 flex min-h-10 cursor-pointer items-center gap-3">
          <Checkbox checked={isGift} onCheckedChange={(on) => setIsGift(on === true)} />
          It is a gift. Leave the prices out of the box.
        </label>
        {isGift && (
          <Field className="mt-3">
            <FieldLabel htmlFor={`${own}-message`}>Your message (optional)</FieldLabel>
            <Textarea id={`${own}-message`} rows={3} maxLength={200} value={message} aria-describedby={`${own}-left`} onChange={(event) => setMessage(event.target.value)} />
            <p id={`${own}-left`} className="text-[13px] text-ink-2">
              We print it on a card. {200 - message.length} letters left.
            </p>
          </Field>
        )}
        {onward}
      </>
    ),
    payment: (
      <>
        <div>
          <label htmlFor={`${own}-gift`} className="mb-2 block font-medium">
            Gift card
          </label>
          <div className="flex gap-2">
            <Input
              id={`${own}-gift`}
              autoComplete="off"
              spellCheck={false}
              value={giftCode}
              aria-invalid={!!quote.data?.giftCardError || undefined}
              aria-describedby={`${own}-gift-said`}
              onChange={(event) => setGiftCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return
                event.preventDefault()
                addGiftCard()
              }}
              className="min-w-0 flex-1"
            />
            <Button type="button" variant="outline" className={quiet} {...held(!giftCode.trim())} onClick={addGiftCard}>
              Use it
            </Button>
          </div>
          <p id={`${own}-gift-said`} role="status" className="text-danger-ink not-empty:mt-2">
            {quote.data?.giftCardError}
          </p>
          <ul>
            {giftCards.map((code) => {
              const got = sums?.giftCards?.find((g) => g.code === code)
              return (
                <li key={code} className="mt-3 flex items-center gap-3 bg-(--wash) ps-4">
                  <span className="min-w-0 flex-1 py-2.5">
                    Ending {code.slice(-4)}
                    {got && <span className="text-ink-2">{`, pays ${cash(got.amount)}, ${cash(got.left)} stays on it`}</span>}
                  </span>
                  <button type="button" aria-label={`Take off the gift card ending ${code.slice(-4)}`} onClick={() => setGiftCards(giftCards.filter((other) => other !== code))} className="grid size-11 shrink-0 cursor-pointer place-items-center focus-ring-inset hover:bg-hover">
                    <XIcon play="none" className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        {covered ? (
          <p className="mt-6">Your gift card pays for all of it. You don&apos;t need another way to pay.</p>
        ) : (
          <Rows label={giftCards.length && sums ? `Pay the other ${cash(sums.total)} with` : "Pay with"} value={payWith} onChange={(id) => (setPayWith(id), pay.clear())}>
            {account?.cards?.map((c) => <Row key={c.id} id={c.id} title={`${c.brand} ending ${c.last4}`} />)}
            <Row id="new" title={account?.cards?.length ? "Another card" : "Card"}>
              <PaymentSlot status={paymentStatus} onRetry={onPaymentRetry}>
                {payment}
              </PaymentSlot>
            </Row>
            {ways.map((way) => (
              <Row key={way.id} id={way.id} title={way.label}>
                <p className="text-ink-2">{way.note}</p>
              </Row>
            ))}
          </Rows>
        )}
        {onward}
      </>
    ),
    review: (
      <>
        <p className="text-ink-2">
          Look it over. {returns}
        </p>
        <PaymentProblem pay={pay} className="mt-5" />
        {pay.state !== "unknown" && (
          <Button type="submit" className={cn(solid, "mt-6 h-14 w-full")} {...held(pay.busy || quote.data?.delivery === undefined)}>
            {pay.busy && <Spinner />}
            {pay.state === "confirming" ? "Approve it with your bank" : pay.busy ? "Placing the order" : `Place the order${sums ? `, ${cash(sums.total)}` : ""}`}
          </Button>
        )}
        <p className="mt-3 flex items-center justify-center gap-2 text-[13px] text-ink-2">
          <LockIcon play="none" className="size-3.5" /> {covered || (sums && !sums.total) ? "Nothing goes on a card." : "You are charged when you press this, and not before."}
        </p>
      </>
    ),
  }

  let body: React.ReactNode
  if (error) {
    body = (
      <div className="mx-auto grid max-w-[420px] justify-items-center gap-3 py-24 text-center">
        <TriangleAlertIcon className="size-6 text-danger-ink" />
        <h1 className="text-[20px] font-semibold">Your bag didn&apos;t load</h1>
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
      <div role="status" aria-label="Loading your bag" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <h1 className="sr-only">Checkout</h1>
        <div className="grid content-start gap-3">
          <Skeleton className="h-72" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
        <Skeleton className="h-96" />
      </div>
    )
  } else if (page === "placed") {
    body = (
      <Placed
        {...{ heading, orderId, items, pickup, shop, method, returns, link, orderHref, shopHref, cash }}
        email={form.values.email.trim()}
        address={pickup || !address.street ? "" : `${address.street}, ${address.postcode} ${address.city}`}
        onCreateAccount={account ? undefined : onCreateAccount}
      />
    )
  } else if (!items.length) {
    body = (
      <div className="grid justify-items-center gap-3 py-28 text-center">
        <h1 className="text-[24px] font-semibold">Your bag is empty</h1>
        <p className="text-ink-2">What you pick stays here for two weeks.</p>
        {shopHref && (
          <Button asChild className={cn(solid, "mt-3")}>
            <a {...link(shopHref)}>Go to the shop</a>
          </Button>
        )}
      </div>
    )
  } else {
    body = (
      <div className="grid items-start gap-x-12 gap-y-6 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_360px]">
        <h1 ref={heading} tabIndex={-1} className="sr-only">
          Checkout
        </h1>
        <aside aria-label="Your bag" className="lg:order-2 lg:sticky lg:top-8">
          <button type="button" aria-expanded={bagOpen} onClick={() => setBagOpen(!bagOpen)} className="flex min-h-14 w-full cursor-pointer items-center gap-2 border border-line bg-surface px-4 font-medium focus-ring lg:hidden">
            {bagOpen ? "Hide your bag" : `Your bag, ${items.reduce((all, item) => all + item.quantity, 0)} ${items.reduce((all, item) => all + item.quantity, 0) === 1 ? "thing" : "things"}`}
            <ChevronDownIcon play="none" className={cn("size-4 transition-[rotate] duration-150", bagOpen && "rotate-180")} />
            <span className="ms-auto tabular-nums">{sums && cash(sums.total)}</span>
          </button>
          <div className={cn("max-lg:border-x max-lg:border-b max-lg:border-line max-lg:bg-surface max-lg:p-4", !bagOpen && "max-lg:hidden")}>
            <Bag
              {...{ items, sums, promo, cash, own }}
              loading={quote.loading}
              locked={locked}
              problem={quote.error}
              promoError={quote.data?.promoError}
              onRetry={quote.retry}
              onPromo={setPromo}
              onSize={(id, size) => change(items.map((item) => (item.id === id ? { ...item, size } : item)))}
              onRemove={(id) => {
                setSaid(`${items.find((item) => item.id === id)?.name} is out of your bag.`)
                change(items.filter((item) => item.id !== id))
              }}
            />
          </div>
        </aside>
        <ol className="min-w-0">
          {STEPS.map((at, n) => {
            const open = at === step
            /* The card fields have to stay on the page until the payment is through. */
            const keep = at === "payment" && done(at)
            return (
              <li key={at} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-4 pb-3 max-sm:grid-cols-[28px_minmax(0,1fr)] max-sm:gap-x-3">
                {n < STEPS.length - 1 && <span aria-hidden className={cn("absolute start-4 top-10 bottom-[-12px] w-px max-sm:start-3.5", done(at) ? "bg-brand" : "bg-line")} />}
                <span aria-hidden className={cn("z-[1] mt-5 grid size-8 place-items-center rounded-full border text-[14px] font-semibold max-sm:size-7", done(at) ? "border-brand bg-brand text-brand-ink" : open ? "border-brand bg-surface text-brand" : "border-line bg-page text-ink-2")}>
                  {done(at) ? <CheckIcon play="none" className="size-4" /> : n + 1}
                </span>
                <section aria-labelledby={`${own}-${at}`} className={cn("min-w-0 border border-line bg-surface px-7 max-sm:px-4", open ? "py-6" : "py-5")}>
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <h2 id={`${own}-${at}`} tabIndex={-1} aria-current={open ? "step" : undefined} className={cn("scroll-mt-6 text-[19px] leading-8 font-semibold tracking-[-0.012em] outline-none", !open && !done(at) && "text-ink-2")}>
                        <span className="sr-only">Step {n + 1}, </span>
                        {TITLES[at]}
                      </h2>
                      {done(at) && <p className="break-words text-ink-2">{summary[at]}</p>}
                    </div>
                    {done(at) && (
                      <button type="button" disabled={locked} aria-label={`Edit ${TITLES[at].toLowerCase()}`} onClick={() => (pay.clear(), move(at))} className={cn(textButton, "-my-1 shrink-0")}>
                        Edit
                      </button>
                    )}
                  </div>
                  {(open || keep) && (
                    <form noValidate hidden={!open} onSubmit={next} className="mt-5">
                      {open && alarm}
                      {bodies[at]}
                    </form>
                  )}
                </section>
              </li>
            )
          })}
        </ol>
        <p role="status" className="sr-only">
          {said}
        </p>
      </div>
    )
  }

  return (
    <div ref={root} data-density="comfortable" className={cn(look, "min-h-svh bg-page text-[length:var(--fs-ui)] leading-[22px] text-ink", className)}>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto grid h-18 max-w-[1120px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 max-sm:h-16 max-sm:px-4">
          <span className="flex min-w-0 items-center gap-2.5 text-[17px] font-semibold">
            {logo} <span className="truncate max-sm:sr-only">{appName}</span>
          </span>
          <span aria-hidden className="text-[20px] font-bold tracking-[-0.012em]">
            {page === "placed" ? "Thank you" : "Checkout"}
          </span>
          {shopHref && (
            <a {...link(shopHref)} className={cn(textButton, "flex items-center justify-self-end whitespace-nowrap")}>
              <span className="max-sm:hidden">Back to the shop</span>
              <span className="sm:hidden">Shop</span>
            </a>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-[1120px] px-6 py-10 max-sm:px-4 max-sm:py-4">{body}</main>
    </div>
  )
}

/* ---------------------------------------------------------- rows to pick */

const RowsValue = React.createContext("")

/** A joined list with one picked. What a row holds shows only while it is picked. */
function Rows({ id, label, value, error, onChange, className, children }: { id?: string; label: string; value: string; error?: string; onChange: (id: string) => void; className?: string; children: React.ReactNode }) {
  const own = React.useId()
  return (
    <div className={cn("mt-6", className)}>
      <p id={`${own}-label`} className="mb-2 font-medium">
        {label}
      </p>
      <RowsValue.Provider value={value}>
        <RadioGroup id={id} aria-labelledby={`${own}-label`} aria-describedby={error ? `${own}-error` : undefined} value={value} onValueChange={onChange} className="grid-cols-[minmax(0,1fr)] gap-0">
          {children}
        </RadioGroup>
      </RowsValue.Provider>
      {error && (
        <p id={`${own}-error`} role="alert" className="mt-2 text-danger-ink">
          {error}
        </p>
      )}
    </div>
  )
}

function Row({ id, title, note, end, children }: { id: string; title: string; note?: string; end?: string; children?: React.ReactNode }) {
  const own = React.useId()
  const picked = React.useContext(RowsValue) === id
  return (
    <div className={cn("relative -mt-px border border-line-field first:mt-0", picked && "z-[1] bg-(--wash)/50 inset-ring inset-ring-brand")}>
      <label className="flex min-h-14 cursor-pointer items-center gap-3.5 px-4 py-3">
        <RadioGroupItem value={id} aria-describedby={note ? `${own}-note` : undefined} aria-label={end ? `${title}, ${end}` : title} />
        <span className="min-w-0 flex-1">
          <span className="font-medium">{title}</span>
          {note && (
            <span id={`${own}-note`} className="block text-[14px] text-ink-2">
              {note}
            </span>
          )}
        </span>
        {end && <span className="tabular-nums">{end}</span>}
      </label>
      {picked && children && <div className="px-4 pb-4 ps-12 max-sm:ps-4">{children}</div>}
    </div>
  )
}

/* -------------------------------------------------------------------- bag */

function Bag({
  items,
  sums,
  promo,
  promoError,
  loading,
  locked,
  problem,
  cash,
  own,
  onRetry,
  onPromo,
  onSize,
  onRemove,
}: {
  items: StitchItem[]
  sums?: StitchQuote
  promo: string
  promoError?: string
  loading: boolean
  locked: boolean
  problem?: string
  cash: (amount: number) => string
  own: string
  onRetry: () => void
  onPromo: (code: string) => void
  onSize: (id: string, size: string) => void
  onRemove: (id: string) => void
}) {
  const [code, setCode] = React.useState("")
  const use = () => {
    if (!code.trim() || locked) return
    onPromo(code.trim().toUpperCase())
    setCode("")
  }
  return (
    <>
      <h2 className="mb-4 text-[17px] font-semibold max-lg:sr-only">Your bag</h2>
      <ul className="grid gap-5">
        {items.map((item) => {
          const left = item.sizes?.find((s) => s.size === item.size)?.left
          return (
            <li key={item.id} className="flex gap-4">
              <div aria-hidden className="h-[104px] w-[84px] shrink-0 bg-fill [&>*]:size-full">
                {item.picture}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex gap-3">
                  <h3 className="min-w-0 flex-1 leading-5 font-medium">{item.name}</h3>
                  <p className="text-end leading-5 tabular-nums">
                    {cash(item.price * item.quantity)}
                    {item.was && <s className="block text-[13px] text-ink-2">{cash(item.was * item.quantity)}</s>}
                  </p>
                </div>
                <p className="text-[14px] text-ink-2">
                  {[item.colour, item.quantity > 1 && `${item.quantity} of them`].filter(Boolean).join(", ")}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3">
                  {item.sizes && item.sizes.length > 0 ? (
                    <Select value={item.size} disabled={locked} onValueChange={(size) => onSize(item.id, size)}>
                      <SelectTrigger aria-label={`Size of ${item.name}`} className="h-10 w-auto min-w-24 px-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={look}>
                        {item.sizes.map((s) => (
                          <SelectItem key={s.size} value={s.size} disabled={s.left < item.quantity}>
                            {s.size}
                            {s.left < item.quantity && ", sold out"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <span className="text-[14px]">{item.size}</span>
                  )}
                  <button type="button" disabled={locked} aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)} className={cn(textButton, "text-[14px]")}>
                    Remove
                  </button>
                </div>
                {left !== undefined && left < 4 && <p className="mt-1 text-[14px] font-medium text-danger-ink">{left ? `Only ${left} left` : "Sold out in this size"}</p>}
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mt-6 border-t border-line pt-5">
        {promo && !promoError ? (
          <p className="flex items-center gap-3 bg-(--wash) ps-4">
            <span className="flex-1">{promo}</span>
            <button type="button" disabled={locked} aria-label={`Take off the code ${promo}`} onClick={() => onPromo("")} className="grid size-11 cursor-pointer place-items-center focus-ring-inset hover:bg-hover">
              <XIcon play="none" className="size-4" />
            </button>
          </p>
        ) : (
          <div className="flex gap-2">
            <Input
              aria-label="Promo code"
              placeholder="Promo code"
              autoComplete="off"
              disabled={locked}
              value={code}
              aria-invalid={!!promoError || undefined}
              aria-describedby={`${own}-promo`}
              onChange={(event) => setCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return
                event.preventDefault()
                use()
              }}
              className="min-w-0 flex-1"
            />
            <Button type="button" variant="outline" className={quiet} {...held(locked || !code.trim())} onClick={use}>
              Use it
            </Button>
          </div>
        )}
        <p id={`${own}-promo`} role="status" className="text-danger-ink not-empty:mt-2">
          {promoError}
        </p>
      </div>
      <div className="mt-5 border-t border-line pt-5">
        {problem ? (
          <div role="alert" className="flex items-center justify-between gap-3 text-danger-ink">
            {problem}
            <Button type="button" variant="outline" className={quiet} onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : !sums ? (
          <div role="status" aria-label="Working out the total" className="grid gap-3">
            <Skeleton className="h-5" />
            <Skeleton className="h-7" />
          </div>
        ) : (
          <dl aria-busy={loading} className={cn("grid gap-2 tabular-nums transition-opacity duration-150", loading && "opacity-50")}>
            {(
              [
                ["Subtotal", cash(sums.subtotal)],
                ...(sums.promo ? [[sums.promo.label, cash(sums.promo.amount)]] : []),
                ["Delivery", sums.delivery === undefined ? "In step 2" : sums.delivery ? cash(sums.delivery) : "Free"],
                ...(sums.tax === undefined ? [] : [["Tax", cash(sums.tax)]]),
                ...(sums.giftCards ?? []).map((g) => [`Gift card ending ${g.code.slice(-4)}`, cash(-g.amount)]),
              ] as [string, string][]
            ).map(([label, amount]) => (
              <div key={label} className="flex justify-between gap-4 text-ink-2">
                <dt>{label}</dt>
                <dd>{amount}</dd>
              </div>
            ))}
            <div className="mt-1 flex justify-between gap-4 text-[18px] font-semibold">
              <dt>{sums.giftCards?.length ? "Left to pay" : "Total"}</dt>
              <dd>{cash(sums.total)}</dd>
            </div>
          </dl>
        )}
      </div>
    </>
  )
}

/* ----------------------------------------------------------------- placed */

function Placed({
  heading,
  orderId,
  email,
  items,
  pickup,
  shop,
  method,
  address,
  returns,
  link,
  orderHref,
  shopHref,
  cash,
  onCreateAccount,
}: {
  heading: React.RefObject<HTMLHeadingElement | null>
  orderId: string
  email: string
  items: StitchItem[]
  pickup: boolean
  shop?: StitchShop
  method?: StitchMethod
  address: string
  returns: string
  link: (href: string) => { href: string; onClick: (event: React.MouseEvent) => void }
  orderHref?: string
  shopHref?: string
  cash: (amount: number) => string
  onCreateAccount?: (password: string) => SaveAnswer | Promise<SaveAnswer>
}) {
  const saves = useSaves()
  const [made, setMade] = React.useState(false)
  const form = useFields({ password: "" }, (v) => ({ password: v.password.length >= 8 ? "" : "Use at least 8 characters" }))
  const after = [
    ["Now", `A receipt is on its way${email ? ` to ${email}` : ""}.`],
    ["Next", pickup ? "We get it ready in the shop, and write when it is." : "We pack it, and write when it leaves."],
    [pickup ? (shop?.ready ?? "Then") : (method?.label ?? "Then"), pickup ? `Pick it up at ${shop?.name ?? "the shop"}${shop ? `, ${shop.address}` : ""}.` : `It is at your door${address ? `, ${address}` : ""}.`],
  ]
  return (
    <div className="grid items-start gap-x-12 gap-y-8 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8">
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-[34px] leading-10 font-semibold tracking-[-0.025em] outline-none max-sm:text-[28px] max-sm:leading-9">
            Your order is placed
          </h1>
          {orderId && <p className="mt-2 text-ink-2">Order {orderId}</p>}
        </div>
        <ol className="border border-line bg-surface">
          {after.map(([when, what]) => (
            <li key={when} className="grid grid-cols-[160px_minmax(0,1fr)] gap-x-4 border-line px-6 py-4 not-first:border-t max-sm:grid-cols-[minmax(0,1fr)] max-sm:px-4">
              <span className="font-semibold capitalize">{when}</span>
              <span>{what}</span>
            </li>
          ))}
        </ol>
        <p className="text-ink-2">{returns}</p>
        <div className="flex flex-wrap gap-3">
          {orderHref && orderId && (
            <Button asChild className={solid}>
              <a {...link(orderHref + orderId)}>Follow your order</a>
            </Button>
          )}
          {shopHref && (
            <Button asChild variant="outline" className={cn(quiet, "h-13")}>
              <a {...link(shopHref)}>Back to the shop</a>
            </Button>
          )}
        </div>
        {onCreateAccount &&
          (made ? (
            <p role="status" className="bg-(--wash) p-6 font-medium">
              Your account is ready. The order is in it.
            </p>
          ) : (
            <form
              noValidate
              className="border border-line bg-surface p-6 max-sm:p-4"
              onSubmit={async (event) => {
                event.preventDefault()
                if (saves.busy || !form.check()) return
                if (await saves.save("account", () => onCreateAccount(form.values.password), "We couldn't make the account. Your order is fine.")) setMade(true)
              }}
            >
              <h2 className="text-[19px] font-semibold">Keep your details for next time</h2>
              <p className="mt-1 mb-5 text-ink-2">Choose a password, and this order becomes the first one in your account.</p>
              <TextField
                form={form}
                name="password"
                label="Password"
                type="password"
                autoComplete="new-password"
                end={
                  <Button type="submit" variant="outline" className={quiet} {...held(!!saves.busy)}>
                    {saves.busy && <Spinner />} Make it
                  </Button>
                }
              />
              {saves.problem("account") && (
                <p role="alert" className="mt-3 text-danger-ink">
                  {saves.problem("account")}
                </p>
              )}
            </form>
          ))}
      </div>
      <section aria-labelledby="stitch-bought">
        <h2 id="stitch-bought" className="mb-4 text-[17px] font-semibold">
          What you bought
        </h2>
        <ul className="grid gap-5">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4">
              <div aria-hidden className="h-[104px] w-[84px] shrink-0 bg-fill [&>*]:size-full">
                {item.picture}
              </div>
              <div className="min-w-0">
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-[14px] text-ink-2">{[item.colour, item.size, item.quantity > 1 && `${item.quantity} of them`].filter(Boolean).join(", ")}</p>
                <p className="mt-1 tabular-nums">{cash(item.price * item.quantity)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export { StitchCheckoutScreen }
export type { StitchAccount, StitchAddress, StitchAnswer, StitchCheckoutScreenProps, StitchChoice, StitchDelivery, StitchField, StitchItem, StitchMethod, StitchOrder, StitchQuote, StitchShop, StitchStep, StitchView, StitchWay }

"use client"

import * as React from "react"
import "@fontsource-variable/outfit"

import { type SaveAnswer } from "@/lib/block-utils"
import { formatMoney, formatPercent, plainAmount, scaleAmount, sumOf } from "@/lib/money-tools"
import { patchItems, useSavedList } from "@/lib/use-saved-list"
import { cn } from "@/lib/utils"
import { ArrowLeftRightIcon } from "@/components/icons/arrow-left-right"
import { CheckIcon } from "@/components/icons/check"
import { CheckCheckIcon } from "@/components/icons/check-check"
import { ChevronLeftIcon } from "@/components/icons/chevron-left"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import { EyeOffIcon } from "@/components/icons/eye-off"
import { HomeIcon } from "@/components/icons/home"
import { PieChartIcon } from "@/components/icons/pie-chart"
import { PlusIcon } from "@/components/icons/plus"
import { RepeatIcon } from "@/components/icons/repeat"
import { SplitIcon } from "@/components/icons/split"
import { TrashIcon } from "@/components/icons/trash"
import { TriangleAlertIcon } from "@/components/icons/triangle-alert"
import { WalletIcon } from "@/components/icons/wallet"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle } from "@/components/ui/empty-state"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { MoneyInput } from "@/components/ui/money-input"
import { SearchField } from "@/components/ui/search-field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { TrendChart } from "@/components/ui/trend-chart"

/*
 * One person's money: accounts at the side, the month in the middle, and the
 * details of what is picked on the right.
 *
 * Money is whole cents. Money that goes out is below zero, and what is owed is
 * a balance above zero. A transaction that is left out counts nowhere.
 *
 * The look is this screen's own: Plain's tokens set again on its outer element
 * and on every popup, light and dark. Change the colours here. --press is a
 * filled button under the pointer, and --fine, --near and --over are how far a
 * budget is used.
 */
const look = [
  "[font-family:'Outfit_Variable',system-ui,sans-serif] [--fs-ui:15px] [--control:38px] [--row:56px] [--radius:12px] [--card-radius:20px]",
  "[--canvas:#f3f1f9] [--page:#f3f1f9] [--surface:#ffffff] [--field:#ffffff] [--fill:#f3f1f9] [--hover:#e9e5f4] [--raised:#ffffff]",
  "[--line:#e4e0ef] [--line-soft:#eeebf6] [--line-strong:#cbc4de] [--line-field:#8a82a3] [--edge:#8a82a3]",
  "[--ink:#1f1933] [--ink-2:#5b5374] [--ink-3:#6d6587]",
  "[--brand:#5a3fb5] [--brand-ink:#ffffff] [--press:#472f97] [--focus:#5a3fb5]",
  "[--fine:#3f9a78] [--near:#cf8f1d] [--over:#c94a55] [--ok:#3f9a78] [--ok-ink:#23694e] [--warn:#cf8f1d] [--warn-ink:#805200] [--danger:#c94a55] [--danger-ink:#a72f3b] [--danger-fill:#a72f3b]",
  "[--elev-card:0_1px_2px_rgb(48_33_96/0.05)] [--elev-pop:0_18px_44px_-10px_rgb(48_33_96/0.35)]",
  "dark:[--canvas:#130f21] dark:[--page:#130f21] dark:[--surface:#1c172d] dark:[--field:#171226] dark:[--fill:#272039] dark:[--hover:#322a48] dark:[--raised:#40365a]",
  "dark:[--line:#2e2744] dark:[--line-soft:#251f38] dark:[--line-strong:#4a4068] dark:[--line-field:#7d729b] dark:[--edge:#7d729b]",
  "dark:[--ink:#f3f0fb] dark:[--ink-2:#b8afd0] dark:[--ink-3:#9c92b8]",
  "dark:[--brand:#b9a4ff] dark:[--brand-ink:#1d1140] dark:[--press:#cdbdff] dark:[--focus:#b9a4ff]",
  "dark:[--fine:#6fcaa5] dark:[--near:#eab64f] dark:[--over:#f58089] dark:[--ok:#6fcaa5] dark:[--ok-ink:#86d8b7] dark:[--warn:#eab64f] dark:[--warn-ink:#f1c878] dark:[--danger:#f58089] dark:[--danger-ink:#ff9ca3] dark:[--danger-fill:#ab3540]",
  "dark:[--elev-card:none] dark:[--elev-pop:0_18px_44px_rgb(0_0_0/0.6)]",
]
const pop = cn(look)
const lead = "bg-brand text-brand-ink hover:bg-(--press)"
const card = "rounded-(--card-radius) border border-line bg-surface shadow-(--elev-card)"
/** Fields and buttons are tall enough for a thumb on a phone. */
const tall = "max-md:h-11"
const say = (text: string, bad?: boolean) => (bad ? toast.error : toast)(text, { className: pop })

type DuskAccount = { id: string; name: string; kind: "cash" | "invested" | "owed"; bank?: string; digits?: string; balance: number; /** One balance a day, the last one is today. */ history: number[]; limit?: number; updated: string }
type DuskCategory = { id: string; name: string; emoji?: string; color: string; /** A month, in cents. */ budget: number }
type DuskPart = { category: string; /** Below zero, like the transaction. */ amount: number }
type DuskTransaction = {
  id: string
  /** yyyy-mm-dd */
  on: string
  name: string
  amount: number
  /** Null for income and while nobody has picked one. */
  category: string | null
  account: string
  reviewed: boolean
  /** Counts nowhere, such as a move between two accounts. */
  excluded?: boolean
  recurring?: string
  note?: string | null
  /** More than one category. The parts add up to the amount. */
  parts?: DuskPart[] | null
}
type DuskChange = Partial<Pick<DuskTransaction, "category" | "reviewed" | "excluded" | "note" | "parts">>
type DuskRecurring = { id: string; name: string; category: string | null; amount: number; /** Day of the month. */ day: number }
type DuskFix = { id: string; title: string; text: string; action: string; transaction: string; change: DuskChange }
type DuskRule = { /** Every transaction with this name. */ name: string; category: string }
type DuskPage = "overview" | "transactions" | "categories" | "recurring" | "accounts"

type DuskBudgetProps = {
  accounts?: DuskAccount[]
  categories?: DuskCategory[]
  /** The newest first. */
  transactions?: DuskTransaction[]
  recurring?: DuskRecurring[]
  fixes?: DuskFix[]
  onChange?: (ids: string[], change: DuskChange) => SaveAnswer
  onRule?: (rule: DuskRule) => SaveAnswer
  onBudget?: (category: string, budget: number) => SaveAnswer
  onDismiss?: (fix: string) => SaveAnswer
  onConnect?: () => void
  /** yyyy-mm-dd */
  today?: string
  defaultPage?: DuskPage
  /** Opens a transaction, a category or an account on its page. */
  defaultOpen?: string
  currency?: string
  locale?: string
  appName?: string
  logo?: React.ReactNode
  loading?: boolean
  error?: string
  onRetry?: () => void
  className?: string
}

const NONE: never[] = []
const PAGES: [DuskPage, string, typeof HomeIcon][] = [
  ["overview", "This month", HomeIcon],
  ["transactions", "Transactions", ArrowLeftRightIcon],
  ["categories", "Categories", PieChartIcon],
  ["recurring", "Repeats", RepeatIcon],
  ["accounts", "Accounts", WalletIcon],
]
const KINDS: [DuskAccount["kind"], string][] = [
  ["cash", "Cash"],
  ["invested", "Invested"],
  ["owed", "You owe"],
]
const two = (n: number) => String(n).padStart(2, "0")
function shift(month: string, by: number) {
  const n = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + by
  return `${Math.floor(n / 12)}-${two((n % 12) + 1)}`
}
const daysIn = (month: string) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate()
const partsOf = (t: DuskTransaction): DuskPart[] => (t.excluded || t.amount > 0 && !t.category ? NONE : t.parts?.length ? t.parts : [{ category: t.category ?? "", amount: t.amount }])
const tone = (share: number) => (share > 1 ? "var(--over)" : share > 0.85 ? "var(--near)" : "var(--fine)")

type Kit = {
  today: string
  accounts: DuskAccount[]
  categories: DuskCategory[]
  transactions: DuskTransaction[]
  recurring: DuskRecurring[]
  budget: number
  currency: string
  locale: string
  money: (amount: number, options?: { round?: boolean; compact?: boolean; sign?: "always" | "never" }) => string
  day: (on: string, long?: boolean) => string
  monthName: (month: string, long?: boolean) => string
  /** What went out in a month, by category. Refunds count against it. */
  spent: (month: string) => Map<string, number>
  change?: (ids: string[], change: DuskChange, words?: string) => Promise<boolean>
  rule?: (rule: DuskRule) => void
  go: (page: DuskPage, open?: string) => void
}
const KitContext = React.createContext<Kit | null>(null)
const useKit = () => React.useContext(KitContext)!

/** The column on the right has room for the details. Below that they come up from the bottom. */
function useRoomy() {
  return React.useSyncExternalStore(
    (tell) => {
      const query = window.matchMedia("(min-width: 1180px)")
      query.addEventListener("change", tell)
      return () => query.removeEventListener("change", tell)
    },
    () => window.matchMedia("(min-width: 1180px)").matches,
    () => true
  )
}

function DuskBudgetScreen({
  accounts = NONE,
  categories = NONE,
  transactions = NONE,
  recurring = NONE,
  fixes = NONE,
  onChange,
  onRule,
  onBudget,
  onDismiss,
  onConnect,
  today = "2026-01-01",
  defaultPage = "overview",
  defaultOpen,
  currency = "USD",
  locale = "en-US",
  appName = "Plain UI",
  logo,
  loading = false,
  error,
  onRetry,
  className,
}: DuskBudgetProps) {
  const [page, setPage] = React.useState(defaultPage)
  const [open, setOpen] = React.useState(defaultOpen)
  const [month, setMonth] = React.useState(today.slice(0, 7))
  const rows = useSavedList<DuskTransaction>({ defaultItems: transactions })
  const kinds = useSavedList<DuskCategory>({ defaultItems: categories })
  const queue = useSavedList<DuskFix>({ defaultItems: fixes })
  const main = React.useRef<HTMLElement>(null)
  const roomy = useRoomy()

  const words = React.useMemo(() => {
    const make = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options })
    const day = make({ month: "short", day: "numeric" })
    const long = make({ weekday: "long", month: "long", day: "numeric" })
    const month = make({ month: "short" })
    const full = make({ month: "long", year: "numeric" })
    return {
      money: (amount: number, options: { round?: boolean; compact?: boolean; sign?: "always" | "never" } = {}) => formatMoney(amount, currency, { locale, ...options }),
      day: (on: string, all?: boolean) => (all ? long : day).format(new Date(`${on}T00:00Z`)),
      monthName: (which: string, all?: boolean) => (all ? full : month).format(new Date(`${which}-01T00:00Z`)),
    }
  }, [currency, locale])
  const months = React.useMemo(() => {
    const map = new Map<string, Map<string, number>>()
    for (const t of rows.items) {
      const key = t.on.slice(0, 7)
      const by = map.get(key) ?? new Map<string, number>()
      for (const part of partsOf(t)) by.set(part.category, (by.get(part.category) ?? 0) - part.amount)
      map.set(key, by)
    }
    return map
  }, [rows.items])

  function go(next: DuskPage, id?: string) {
    setPage(next)
    setOpen(id)
    requestAnimationFrame(() => {
      main.current?.scrollTo({ top: 0 })
      if (!id) main.current?.focus({ preventScroll: true })
    })
  }
  async function change(ids: string[], next: DuskChange, done?: string) {
    const failed = await rows.change({ ids, apply: patchItems<DuskTransaction>(ids, next), save: () => onChange?.(ids, next), fallback: "That was not saved. It is back to what it was." })
    if (failed) {
      if (!failed.replaced) say(failed.error, true)
      return false
    }
    if (done) say(done)
    return true
  }
  async function rule({ name, category }: DuskRule) {
    const ids = rows.items.filter((t) => t.name === name && !t.parts).map((t) => t.id)
    const failed = await rows.change({ ids, apply: patchItems<DuskTransaction>(ids, { category }), save: () => onRule?.({ name, category }), fallback: "The rule was not saved." })
    if (failed) say(failed.error, true)
    else say(`${ids.length} from ${name} moved, and new ones follow`)
  }
  async function settle(fix: DuskFix, apply: boolean) {
    const drop = (all: DuskFix[]) => all.filter((f) => f.id !== fix.id)
    if (apply && !(await change([fix.transaction], fix.change, "Fixed"))) return
    const failed = await queue.change({ ids: [fix.id], apply: drop, save: apply ? undefined : () => onDismiss?.(fix.id), fallback: "That could not be dismissed." })
    if (failed) say(failed.error, true)
  }

  const kit: Kit = {
    today,
    accounts,
    categories: kinds.items,
    transactions: rows.items,
    recurring,
    budget: sumOf(kinds.items.map((c) => c.budget)),
    currency,
    locale,
    ...words,
    spent: (which) => months.get(which) ?? new Map(),
    change: onChange && change,
    rule: onRule && rule,
    go,
  }

  const transaction = page === "transactions" ? rows.items.find((t) => t.id === open) : undefined
  const category = page === "categories" ? kinds.items.find((c) => c.id === open) : undefined
  const account = page === "accounts" ? accounts.find((a) => a.id === open) : undefined
  const details = transaction ? (
    <TransactionDetails key={transaction.id} item={transaction} />
  ) : category ? (
    <CategoryDetails
      key={`${category.id} ${category.budget}`}
      category={category}
      month={month}
      onBudget={
        onBudget &&
        (async (budget) => {
          const failed = await kinds.change({ ids: [category.id], apply: patchItems<DuskCategory>([category.id], { budget }), save: () => onBudget(category.id, budget), fallback: "The budget was not saved." })
          if (failed) say(failed.error, true)
          return !failed
        })
      }
    />
  ) : account ? (
    <AccountDetails account={account} />
  ) : null
  const waiting = rows.items.filter((t) => !t.reviewed).length

  return (
    <KitContext.Provider value={kit}>
      <div data-density="comfortable" className={cn(look, "flex h-svh bg-page text-[length:var(--fs-ui)] text-ink max-md:flex-col", className)}>
        <aside className="flex min-h-0 shrink-0 flex-col gap-1 overflow-y-auto px-3 py-4 max-md:hidden md:w-64">
          <p className="flex h-10 items-center gap-2.5 px-3 text-[18px] font-semibold tracking-[-0.01em]">
            {logo}
            {appName}
          </p>
          <nav aria-label="Main" className="mt-3 grid gap-0.5">
            {PAGES.map(([id, name, Icon]) => (
              <button
                key={id}
                type="button"
                aria-current={page === id ? "page" : undefined}
                onClick={() => go(id)}
                className="flex h-10 items-center gap-3 rounded-xl px-3 text-start text-ink-2 transition-colors duration-(--motion-fast) hover:bg-hover focus-ring-inset aria-[current]:bg-brand aria-[current]:text-brand-ink"
              >
                <Icon className="size-4.5" />
                <span className="flex-1">{name}</span>
                {id === "transactions" && waiting > 0 && (
                  <span className="text-[13px] tabular-nums">
                    {waiting}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </button>
            ))}
          </nav>
          {KINDS.map(([kind, name]) => {
            const list = accounts.filter((a) => a.kind === kind)
            return (
              list.length > 0 && (
                <div key={kind} className="mt-5">
                  <div className="flex justify-between px-3 pb-1 text-[13px] text-ink-2">
                    <h2>{name}</h2>
                    <span className="tabular-nums">{words.money(sumOf(list.map((a) => a.balance)), { round: true })}</span>
                  </div>
                  <ul>
                    {list.map((a) => (
                      <li key={a.id}>
                        <button type="button" onClick={() => go("accounts", a.id)} aria-current={account?.id === a.id || undefined} className="flex h-9 w-full items-center justify-between gap-3 rounded-lg px-3 text-start text-[14px] transition-colors duration-(--motion-fast) hover:bg-hover focus-ring-inset aria-[current]:bg-hover">
                          <span className="truncate">{a.name}</span>
                          <span className="text-ink-2 tabular-nums">{words.money(a.balance, { round: true })}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            )
          })}
          {onConnect && (
            <Button type="button" variant="ghost" className="mt-3 justify-start text-ink-2" onClick={onConnect}>
              <PlusIcon /> Add an account
            </Button>
          )}
        </aside>
        {/* Nothing in the repeats takes the focus, so the page itself does, and the arrow keys scroll it. */}
        <main ref={main} tabIndex={page === "recurring" ? 0 : -1} className={cn("relative min-h-0 min-w-0 flex-1 overflow-y-auto", page === "recurring" ? "focus-ring-inset" : "outline-none")}>
          <div className="mx-auto w-full max-w-[820px] px-4 py-6 pb-24 md:px-6 md:py-8">
            {error ? (
              <EmptyState role="alert" className="py-28">
                <EmptyStateTitle>This did not load</EmptyStateTitle>
                <EmptyStateDescription>{error}</EmptyStateDescription>
                {onRetry && (
                  <EmptyStateActions>
                    <Button type="button" className={lead} onClick={onRetry}>
                      Try again
                    </Button>
                  </EmptyStateActions>
                )}
              </EmptyState>
            ) : loading ? (
              <div role="status" className="grid gap-4">
                <span className="sr-only">Loading your money</span>
                <Skeleton className="h-10 w-52" />
                <Skeleton className="h-72 rounded-(--card-radius)" />
                <Skeleton className="h-52 rounded-(--card-radius)" />
              </div>
            ) : !accounts.length ? (
              <EmptyState className="py-28">
                <EmptyStateTitle>Bring in your first account</EmptyStateTitle>
                <EmptyStateDescription>Your spending sorts itself into categories, and you see how the month goes.</EmptyStateDescription>
                {onConnect && (
                  <EmptyStateActions>
                    <Button type="button" size="lg" className={lead} onClick={onConnect}>
                      Add an account
                    </Button>
                  </EmptyStateActions>
                )}
              </EmptyState>
            ) : page === "overview" ? (
              <Overview fixes={queue.items} onFix={onChange && ((fix) => settle(fix, true))} onDismiss={onDismiss && ((fix) => settle(fix, false))} />
            ) : page === "transactions" ? (
              <Transactions open={open} onOpen={setOpen} />
            ) : page === "categories" ? (
              <Categories month={month} onMonth={setMonth} open={open} onOpen={setOpen} />
            ) : page === "recurring" ? (
              <Recurring />
            ) : (
              <Accounts open={open} onOpen={setOpen} />
            )}
          </div>
        </main>
        {!loading && !error && page !== "overview" && page !== "recurring" && accounts.length > 0 && (
          <aside aria-label="Details" className="m-4 ms-0 min-h-0 w-[348px] shrink-0 overflow-y-auto rounded-(--card-radius) border border-line bg-surface p-5 max-[1179px]:hidden">
            {details ?? <p className="grid h-full place-content-center text-center text-ink-2">Pick one to see more.</p>}
          </aside>
        )}
        <Sheet open={!roomy && !!details} onOpenChange={(next) => !next && setOpen(undefined)}>
          <SheetContent side="bottom" data-density="comfortable" className={cn(look, "mx-auto max-h-[88svh] max-w-[560px] rounded-t-(--card-radius) p-5")}>
            <SheetTitle className="sr-only">Details</SheetTitle>
            <SheetDescription className="sr-only">What you picked</SheetDescription>
            {details}
          </SheetContent>
        </Sheet>
        <nav aria-label="Main" className="grid shrink-0 grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
          {PAGES.map(([id, name, Icon]) => (
            <button key={id} type="button" aria-current={page === id ? "page" : undefined} onClick={() => go(id)} className="flex h-15 flex-col items-center justify-center gap-1 text-[11px] text-ink-2 focus-ring-inset aria-[current]:font-semibold aria-[current]:text-brand">
              <Icon className="size-5" />
              {name}
            </button>
          ))}
        </nav>
      </div>
    </KitContext.Provider>
  )
}

/* ---- Small parts ---- */

const Title = ({ name, note, children }: { name: string; note?: React.ReactNode; children?: React.ReactNode }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.025em]">{name}</h1>
      {note && <p className="text-ink-2">{note}</p>}
    </div>
    {children}
  </div>
)

function Bar({ share, label, color }: { share: number; label: string; color?: string }) {
  const { locale } = useKit()
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.max(0, Math.min(1, share)) * 100)} aria-valuetext={`${formatPercent(share, { locale, digits: 0 })} used`} className="h-2 overflow-hidden rounded-full bg-hover">
      <span className="block h-full rounded-full transition-[width,background-color] duration-(--motion-slow) motion-reduce:transition-none" style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%`, backgroundColor: color ?? tone(share) }} />
    </div>
  )
}

function Emoji({ category }: { category?: DuskCategory }) {
  return (
    <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl text-[18px]" style={{ backgroundColor: category ? `color-mix(in srgb, ${category.color} 20%, transparent)` : "var(--fill)" }}>
      {category?.emoji ?? "·"}
    </span>
  )
}

function CategorySelect({ value, onChange, label, id, className }: { value: string | null; onChange: (id: string) => void; label?: string; id?: string; className?: string }) {
  const { categories } = useKit()
  return (
    <Select value={value ?? ""} onValueChange={onChange}>
      <SelectTrigger id={id} aria-label={label} className={cn("w-full min-w-0", tall, className)}>
        <SelectValue placeholder="No category" />
      </SelectTrigger>
      <SelectContent data-density="comfortable" className={pop}>
        {categories.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.emoji} {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Each time of a month that something comes again: paid, still to come, or late. */
function useDue() {
  const { recurring, transactions, today } = useKit()
  const month = today.slice(0, 7)
  return recurring
    .map((r) => {
      const on = `${month}-${two(Math.min(r.day, daysIn(month)))}`
      const paid = transactions.find((t) => t.recurring === r.id && t.on.startsWith(month))
      return { ...r, on, paid, state: paid ? ("paid" as const) : on < today ? ("late" as const) : ("due" as const) }
    })
    .sort((a, b) => a.on.localeCompare(b.on))
}

function Overview({ fixes, onFix, onDismiss }: { fixes: DuskFix[]; onFix?: (fix: DuskFix) => void; onDismiss?: (fix: DuskFix) => void }) {
  const { today, day, categories, transactions, spent, budget, money, go, change, accounts } = useKit()
  const month = today.slice(0, 7)
  const by = spent(month)
  const total = sumOf([...by.values()])
  const due = useDue()
  const toCome = due.filter((r) => r.state !== "paid")
  const review = transactions.filter((t) => !t.reviewed)
  const top = [...categories].sort((a, b) => (by.get(b.id) ?? 0) - (by.get(a.id) ?? 0)).slice(0, 5)
  const days = daysIn(month)
  const line = (() => {
    const each = Array.from({ length: days }, () => 0)
    for (const t of transactions) if (t.on.startsWith(month)) for (const part of partsOf(t)) each[Number(t.on.slice(8)) - 1] -= part.amount
    const at = Number(today.slice(8))
    let sum = 0
    return each.map((value, n) => (n < at ? (sum += value) : null))
  })()
  const free = budget - total
  const own = sumOf(accounts.map((a) => (a.kind === "owed" ? -a.balance : a.balance)))
  /* Every history ends today, so they are lined up from the end. An account that is newer adds nothing to the days before it. */
  const long = Math.max(0, ...accounts.map((a) => a.history.length))
  const worth = Array.from({ length: long }, (_, n) => sumOf(accounts.map((a) => (a.kind === "owed" ? -1 : 1) * (a.history[n - long + a.history.length] ?? (a.history.length ? 0 : a.balance)))))

  return (
    <>
      <Title name="This month" note={day(today, true)} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="month-line" className={cn(card, "p-5 lg:col-span-2 md:p-6")}>
          <h2 id="month-line" className="text-ink-2">
            {free < 0 ? "Over your budget this month" : "Left to spend this month"}
          </h2>
          <p className="text-[44px] leading-tight font-semibold tracking-[-0.03em] tabular-nums">{money(Math.abs(free), { round: true })}</p>
          <p className="text-ink-2">
            {money(total, { round: true })} of {money(budget, { round: true })} spent
          </p>
          <TrendChart
            className="mt-4 h-52"
            label="Spent so far this month"
            labels={line.map((_, n) => day(`${month}-${two(n + 1)}`))}
            lines={[
              { name: "Spent", values: line, area: true },
              { name: "Even pace", values: line.map((_, n) => scaleAmount(budget, n + 1, days)), color: "var(--ink-3)", dashed: true, width: 1.5 },
            ]}
            min={0}
            format={(value) => money(value, { round: true })}
            ticks={5}
          />
        </section>

        {fixes.length > 0 && (
          <section aria-labelledby="fixes" className="lg:col-span-2">
            <h2 id="fixes" className="mb-2 px-1 font-semibold">
              {fixes.length === 1 ? "One thing looks off" : `${fixes.length} things look off`}
            </h2>
            <ul className="grid gap-3 lg:grid-cols-3">
              {fixes.slice(0, 3).map((fix) => (
                <li key={fix.id} className={cn(card, "flex flex-col gap-2 p-4 animate-in fade-in-0 duration-(--motion-slow)")}>
                  <h3 className="flex items-center gap-2 font-semibold">
                    <TriangleAlertIcon play="none" className="size-4 text-(--near)" /> {fix.title}
                  </h3>
                  <p className="text-[14px] text-ink-2">{fix.text}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    {onFix && (
                      <Button type="button" className={cn(lead, tall)} onClick={() => onFix(fix)}>
                        {fix.action}
                      </Button>
                    )}
                    {onDismiss && (
                      <Button type="button" variant="ghost" className={tall} onClick={() => onDismiss(fix)}>
                        It is fine<span className="sr-only">: {fix.title}</span>
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="over-review" className={cn(card, "p-5")}>
          <Head id="over-review" name="New to you" more="All" onMore={() => go("transactions")} />
          {review.length ? (
            <>
              <ul className="-mx-2">
                {review.slice(0, 4).map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => go("transactions", t.id)} className="flex min-h-13 w-full items-center gap-3 rounded-xl px-2 text-start transition-colors duration-(--motion-fast) hover:bg-fill focus-ring-inset">
                      <Emoji category={categories.find((c) => c.id === t.category)} />
                      <span className="min-w-0 flex-1 truncate">{t.name}</span>
                      <span className="tabular-nums">{money(t.amount)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {change && (
                <Button type="button" variant="outline" className={cn("mt-3 w-full", tall)} onClick={() => change(review.map((t) => t.id), { reviewed: true }, `${review.length} reviewed`)}>
                  <CheckCheckIcon /> {review.length === 1 ? "I have seen it" : `I have seen all ${review.length}`}
                </Button>
              )}
            </>
          ) : (
            <p className="py-8 text-center text-ink-2">You have seen everything.</p>
          )}
        </section>

        <section aria-labelledby="over-top" className={cn(card, "p-5")}>
          <Head id="over-top" name="Where it goes" more="All" onMore={() => go("categories")} />
          {!top.length && <p className="py-8 text-center text-ink-2">No categories yet.</p>}
          <ul className="grid gap-4">
            {top.map((c) => (
              <li key={c.id}>
                <p className="mb-1.5 flex justify-between gap-3">
                  <span>
                    <span aria-hidden>{c.emoji}</span> {c.name}
                  </span>
                  <span className="text-ink-2 tabular-nums">
                    {money(by.get(c.id) ?? 0, { round: true })} of {money(c.budget, { round: true })}
                  </span>
                </p>
                <Bar share={c.budget ? (by.get(c.id) ?? 0) / c.budget : 0} label={c.name} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="over-next" className={cn(card, "p-5")}>
          <Head id="over-next" name="Coming up" more="All" onMore={() => go("recurring")} />
          {!toCome.length && <p className="py-8 text-center text-ink-2">{due.length ? "Nothing else is due this month." : "Nothing repeats yet."}</p>}
          <ul className="grid gap-3">
            {toCome.slice(0, 4).map((r) => (
              <li key={r.id} className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate">{r.name}</span>
                  <span className={cn("text-[13px]", r.state === "late" ? "text-danger-ink" : "text-ink-2")}>{r.state === "late" ? `Expected ${day(r.on)}, not seen yet` : day(r.on)}</span>
                </span>
                <span className="tabular-nums">{money(r.amount, { sign: r.amount > 0 ? "always" : undefined })}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="over-worth" className={cn(card, "flex flex-col p-5")}>
          <Head id="over-worth" name="What you are worth" more="Accounts" onMore={() => go("accounts")} />
          <p className="text-[28px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">{money(own, { round: true })}</p>
          <TrendChart className="mt-auto h-28 pt-3" curve="smooth" label="What you are worth, last 90 days" labels={worth.map((_, n) => day(new Date(Date.parse(`${today}T00:00Z`) - (worth.length - 1 - n) * 864e5).toISOString().slice(0, 10)))} lines={[{ name: "What you are worth", values: worth, area: true }]} format={(value) => money(value, { round: true })} />
        </section>
      </div>
    </>
  )
}

const Head = ({ id, name, more, onMore }: { id: string; name: string; more: string; onMore: () => void }) => (
  <div className="mb-3 flex items-center justify-between">
    <h2 id={id} className="font-semibold">
      {name}
    </h2>
    <Button type="button" variant="link" onClick={onMore}>
      {more}
      <span className="sr-only"> {name}</span>
    </Button>
  </div>
)

const SHOWN = 60

function Transactions({ open, onOpen }: { open?: string; onOpen: (id: string) => void }) {
  const { transactions, categories, money, day, change, currency } = useKit()
  const [show, setShow] = React.useState<"review" | "all">(() => (transactions.some((t) => !t.reviewed) ? "review" : "all"))
  const [query, setQuery] = React.useState("")
  const [count, setCount] = React.useState(SHOWN)
  const list = React.useRef<HTMLDivElement>(null)
  const nameOf = (id: string | null) => categories.find((c) => c.id === id)?.name
  const asked = query.trim().toLowerCase()
  /* What was reviewed here a moment ago stays in its place until the list is left. */
  const [start] = React.useState(() => new Set(transactions.filter((t) => !t.reviewed).map((t) => t.id)))
  const found = transactions.filter((t) => (show === "all" || !t.reviewed || start.has(t.id)) && (!asked || `${t.name} ${nameOf(t.category) ?? ""} ${t.note ?? ""} ${plainAmount(Math.abs(t.amount), currency)}`.toLowerCase().includes(asked)))
  const shown = found.slice(0, count)
  const days = [...new Set(shown.map((t) => t.on))]
  const left = transactions.filter((t) => !t.reviewed).length

  function keys(event: React.KeyboardEvent) {
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-row]")
    if (!row || event.metaKey || event.ctrlKey || event.altKey) return
    const all = [...list.current!.querySelectorAll<HTMLElement>("[data-row]")]
    const by = { ArrowDown: 1, j: 1, ArrowUp: -1, k: -1 }[event.key]
    const item = transactions.find((t) => t.id === row.dataset.row)
    const move = (n: number) => {
      const next = all[all.indexOf(row) + n]
      next?.focus()
      next?.scrollIntoView({ block: "nearest" })
    }
    if (by) {
      event.preventDefault()
      move(by)
    } else if (event.key === "r" && item && change) {
      event.preventDefault()
      void change([item.id], { reviewed: !item.reviewed })
      if (!item.reviewed) move(1)
    } else if (event.key === "x" && item && change) {
      event.preventDefault()
      void change([item.id], { excluded: !item.excluded })
    }
  }

  return (
    <>
      <Title name="Transactions" note={left ? `${left} new` : "All reviewed"}>
        <ToggleGroup type="single" value={show} onValueChange={(next) => next && setShow(next as "all")} aria-label="Show">
          <ToggleGroupItem value="review" className="max-md:h-10">
            New to you
          </ToggleGroupItem>
          <ToggleGroupItem value="all" className="max-md:h-10">
            All
          </ToggleGroupItem>
        </ToggleGroup>
      </Title>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchField
          value={query}
          onValueChange={(next) => {
            setQuery(next)
            setCount(SHOWN)
          }}
          placeholder="Name, category or amount"
          aria-label="Search transactions"
          className={cn("min-w-52 flex-1", tall)}
        />
        {change && (
          <p className="flex items-center gap-1.5 text-[13px] text-ink-2 max-md:hidden">
            <Kbd>↓</Kbd> next <Kbd>R</Kbd> reviewed <Kbd>X</Kbd> leave out
          </p>
        )}
      </div>
      <div ref={list} onKeyDown={keys}>
        {days.map((on) => (
          <section key={on} aria-label={day(on, true)} className="mb-4">
            <h2 className="px-2 pb-1.5 text-[14px] text-ink-2">{day(on, true)}</h2>
            <ul className={cn(card, "p-1.5")}>
              {shown
                .filter((t) => t.on === on)
                .map((t) => {
                  const category = categories.find((c) => c.id === t.category)
                  return (
                    <li key={t.id} className={cn("flex items-center rounded-2xl transition-colors duration-(--motion-fast) hover:bg-fill", open === t.id && "bg-fill")}>
                      {change && (
                        <label className="grid size-11 shrink-0 place-items-center">
                          <Checkbox checked={t.reviewed} aria-label={`Reviewed: ${t.name}, ${money(t.amount)}`} onCheckedChange={(on) => change([t.id], { reviewed: on === true })} />
                        </label>
                      )}
                      <button type="button" data-row={t.id} aria-current={open === t.id || undefined} onClick={() => onOpen(t.id)} className={cn("flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl pe-3 text-start focus-ring-inset", !change && "ps-2")}>
                        <Emoji category={category} />
                        <span className="min-w-0 flex-1">
                          <span className={cn("block truncate", !t.reviewed && "font-semibold")}>{t.name}</span>
                          <span className="block truncate text-[13px] text-ink-2">
                            {t.excluded ? "Left out" : t.parts?.length ? t.parts.map((p) => nameOf(p.category)).join(", ") : (category?.name ?? (t.amount > 0 ? "Income" : "No category"))}
                            {t.note && `, ${t.note}`}
                          </span>
                        </span>
                        {t.recurring && <RepeatIcon play="none" className="size-4 text-ink-3" />}
                        <span className={cn("tabular-nums", t.excluded && "text-ink-2 line-through", t.amount > 0 && !t.excluded && "text-(--ok-ink)")}>{money(t.amount, { sign: t.amount > 0 ? "always" : undefined })}</span>
                      </button>
                    </li>
                  )
                })}
            </ul>
          </section>
        ))}
      </div>
      {!found.length && (
        <EmptyState className={cn(card, "py-16")}>
          <EmptyStateTitle>{asked ? "Nothing fits" : "Nothing new"}</EmptyStateTitle>
          <EmptyStateDescription>{asked ? "Try fewer words, or look under All." : "New ones show up here first."}</EmptyStateDescription>
        </EmptyState>
      )}
      {found.length > count && (
        <Button type="button" variant="outline" className={cn("mx-auto flex", tall)} onClick={() => setCount(count + SHOWN)}>
          Show more
        </Button>
      )}
    </>
  )
}

function TransactionDetails({ item }: { item: DuskTransaction }) {
  const { money, day, accounts, categories, change, rule, transactions } = useKit()
  const [note, setNote] = React.useState(item.note ?? "")
  const [splitting, setSplitting] = React.useState(false)
  const [offer, setOffer] = React.useState<string | null>(null)
  const same = transactions.filter((t) => t.name === item.name).length
  return (
    <div className="grid gap-5">
      <div className="pe-8">
        <p className="text-ink-2">{day(item.on, true)}</p>
        <h2 className="text-[20px] leading-tight font-semibold">{item.name}</h2>
        <p className="mt-2 text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{money(item.amount)}</p>
        <p className="mt-2 text-ink-2">{accounts.find((a) => a.id === item.account)?.name}</p>
      </div>
      {item.parts?.length ? (
        <div>
          <h3 className="mb-2 font-medium">Split in {item.parts.length}</h3>
          <ul className="grid gap-2">
            {item.parts.map((part, n) => (
              <li key={n} className="flex justify-between gap-3">
                <span>{categories.find((c) => c.id === part.category)?.name}</span>
                <span className="tabular-nums">{money(part.amount)}</span>
              </li>
            ))}
          </ul>
          {change && (
            <Button type="button" variant="outline" className={cn("mt-3", tall)} onClick={() => change([item.id], { parts: null }, "Back in one piece")}>
              Put it back together
            </Button>
          )}
        </div>
      ) : (
        (item.amount < 0 || item.category) && (
          <Field>
            <FieldLabel htmlFor="one-category">Category</FieldLabel>
            {change ? (
              <CategorySelect
                id="one-category"
                value={item.category}
                onChange={(category) => {
                  void change([item.id], { category }).then((ok) => ok && same > 1 && setOffer(category))
                }}
              />
            ) : (
              <p>{categories.find((c) => c.id === item.category)?.name ?? "No category"}</p>
            )}
          </Field>
        )
      )}
      {offer && rule && (
        <div role="status" className="grid gap-2 rounded-xl bg-fill p-4">
          <p>
            Do the same for all {same} from {item.name}, and for new ones?
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              className={cn(lead, tall)}
              onClick={() => {
                setOffer(null)
                rule({ name: item.name, category: offer })
              }}
            >
              Yes, always
            </Button>
            <Button type="button" variant="ghost" className={tall} onClick={() => setOffer(null)}>
              Only this one
            </Button>
          </div>
        </div>
      )}
      {change && (
        <>
          <Field>
            <FieldLabel htmlFor="one-note">Note</FieldLabel>
            <Input id="one-note" value={note} placeholder="What was it for?" className={tall} onChange={(event) => setNote(event.target.value)} onBlur={() => note.trim() !== (item.note ?? "") && change([item.id], { note: note.trim() || null })} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
          </Field>
          <label className="flex min-h-11 items-center justify-between gap-3">
            <span className="flex items-center gap-2.5">
              <EyeOffIcon className="size-4 text-ink-2" /> Leave it out of my numbers
            </span>
            <Switch checked={!!item.excluded} onCheckedChange={(excluded) => change([item.id], { excluded })} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant={item.reviewed ? "outline" : "default"} className={cn("flex-1", !item.reviewed && lead, tall)} onClick={() => change([item.id], { reviewed: !item.reviewed })}>
              <CheckIcon /> {item.reviewed ? "Look at it again" : "Reviewed"}
            </Button>
            {item.amount < 0 && !item.parts?.length && (
              <Button type="button" variant="outline" className={tall} onClick={() => setSplitting(true)}>
                <SplitIcon /> Split
              </Button>
            )}
          </div>
        </>
      )}
      <Dialog open={splitting} onOpenChange={setSplitting}>
        <DialogContent data-density="comfortable" className={pop}>
          <SplitForm
            item={item}
            onSave={(parts) => {
              setSplitting(false)
              void change?.([item.id], { parts }, `Split in ${parts.length}`)
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SplitForm({ item, onSave }: { item: DuskTransaction; onSave: (parts: DuskPart[]) => void }) {
  const { money, currency, locale } = useKit()
  const total = -item.amount
  const half = Math.floor(total / 2)
  const [parts, setParts] = React.useState<{ category: string; amount: number }[]>([
    { category: item.category ?? "", amount: total - half },
    { category: "", amount: half },
  ])
  const put = (n: number, next: Partial<DuskPart>) => setParts(parts.map((p, m) => (m === n ? { ...p, ...next } : p)))
  const left = total - sumOf(parts.map((p) => p.amount))
  const ready = left === 0 && parts.every((p) => p.category && p.amount > 0)
  return (
    <form
      noValidate
      className="contents"
      onSubmit={(event) => {
        event.preventDefault()
        if (ready) onSave(parts.map((p) => ({ category: p.category, amount: -p.amount })))
      }}
    >
      <DialogHeader>
        <DialogTitle>Split {money(total)}</DialogTitle>
        <DialogDescription>{item.name}</DialogDescription>
      </DialogHeader>
      <DialogBody className="grid gap-3">
        {parts.map((part, n) => (
          <div key={n} className="grid grid-cols-[1fr_120px_auto] gap-2">
            <CategorySelect label={`Category of part ${n + 1}`} value={part.category} onChange={(category) => put(n, { category })} />
            <MoneyInput aria-label={`Amount of part ${n + 1}`} currency={currency} locale={locale} value={part.amount} onValueChange={(amount) => put(n, { amount: amount ?? 0 })} className={tall} />
            <Button type="button" variant="ghost" size="icon" aria-label={`Remove part ${n + 1}`} aria-disabled={parts.length < 3} className="max-md:size-11" onClick={() => parts.length > 2 && setParts(parts.filter((_, m) => m !== n))}>
              <TrashIcon />
            </Button>
          </div>
        ))}
        <Button type="button" variant="ghost" className={cn("justify-self-start", tall)} onClick={() => setParts([...parts, { category: "", amount: Math.max(0, left) }])}>
          <PlusIcon /> Another part
        </Button>
        <p role="status" className={cn("rounded-xl bg-fill px-4 py-3", left !== 0 && "text-danger-ink")}>
          {left === 0 ? (parts.every((p) => p.category) ? "It adds up." : "It adds up. Pick a category for each part.") : left > 0 ? `${money(left)} is still missing.` : `${money(-left)} too much.`}
        </p>
      </DialogBody>
      <DialogFooter>
        <Button type="submit" aria-disabled={!ready} className={cn(lead, tall)}>
          Split it
        </Button>
      </DialogFooter>
    </form>
  )
}

function Categories({ month, onMonth, open, onOpen }: { month: string; onMonth: (month: string) => void; open?: string; onOpen: (id: string) => void }) {
  const { categories, spent, budget, money, monthName, today, transactions, locale } = useKit()
  const by = spent(month)
  const total = sumOf([...by.values()])
  const none = by.get("") ?? 0
  const first = transactions.at(-1)?.on.slice(0, 7) ?? month
  const now = today.slice(0, 7)
  const positive = categories.map((c) => ({ ...c, amount: Math.max(0, by.get(c.id) ?? 0) })).filter((c) => c.amount > 0)
  const whole = Math.max(1, sumOf(positive.map((c) => c.amount)))
  const ring = positive.map((c, n) => ({ ...c, from: sumOf(positive.slice(0, n).map((p) => p.amount)) / whole, share: c.amount / whole }))
  return (
    <>
      <Title name="Categories">
        <div role="group" aria-label="Month" className="flex items-center">
          <Button type="button" variant="ghost" size="icon" className="max-md:size-11" aria-label="Month before" aria-disabled={month <= first} onClick={() => month > first && onMonth(shift(month, -1))}>
            <ChevronLeftIcon />
          </Button>
          <span role="status" className="min-w-34 text-center">
            {monthName(month, true)}
          </span>
          <Button type="button" variant="ghost" size="icon" className="max-md:size-11" aria-label="Month after" aria-disabled={month >= now} onClick={() => month < now && onMonth(shift(month, 1))}>
            <ChevronRightIcon />
          </Button>
        </div>
      </Title>
      <div className={cn(card, "mb-4 flex flex-wrap items-center gap-x-10 gap-y-5 p-6")}>
        <div className="relative size-48 max-md:mx-auto">
          <svg aria-hidden viewBox="0 0 100 100" className="size-full -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--fill)" strokeWidth="11" />
            {ring.map((c) => (
              <circle key={c.id} cx="50" cy="50" r="42" fill="none" stroke={c.color} strokeWidth={open === c.id ? 14 : 11} pathLength={1} strokeDasharray={`${Math.max(0.002, c.share - 0.008)} 1`} strokeDashoffset={-c.from} className="transition-[stroke-width] duration-(--motion-base)" />
            ))}
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <p className="text-[13px] text-ink-2">Spent</p>
            <p className="text-[26px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">{money(total, { round: true })}</p>
          </div>
        </div>
        <dl className="grid flex-1 gap-3">
          {[
            ["Budget", money(budget, { round: true })],
            [total > budget ? "Over" : "Left", money(Math.abs(budget - total), { round: true })],
            ["Used", formatPercent(budget ? total / budget : 0, { locale, digits: 0 })],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 border-b border-line-soft pb-3 last:border-0 last:pb-0">
              <dt className="text-ink-2">{name}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ul className={cn(card, "p-2")}>
        {categories.map((c) => {
          const amount = by.get(c.id) ?? 0
          const left = c.budget - amount
          return (
            <li key={c.id}>
              <button type="button" aria-current={open === c.id || undefined} onClick={() => onOpen(c.id)} className="flex min-h-17 w-full items-center gap-3 rounded-2xl px-3 text-start transition-colors duration-(--motion-fast) hover:bg-fill focus-ring-inset aria-[current]:bg-fill">
                <Emoji category={c} />
                <span className="min-w-0 flex-1">
                  <span className="mb-1.5 flex justify-between gap-3">
                    <span className="font-medium">{c.name}</span>
                    <span className="tabular-nums">
                      {money(amount, { round: true })} <span className="text-ink-2">of {money(c.budget, { round: true })}</span>
                    </span>
                  </span>
                  <Bar share={c.budget ? amount / c.budget : amount > 0 ? 2 : 0} label={c.name} />
                </span>
                <span className={cn("w-24 text-end text-[14px] tabular-nums max-md:hidden", left < 0 ? "text-danger-ink" : "text-ink-2")}>
                  {money(Math.abs(left), { round: true })} {left < 0 ? "over" : "left"}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {none > 0 && <p className="mt-3 px-2 text-ink-2">{money(none)} has no category yet.</p>}
    </>
  )
}

/** The transactions in a details panel. Each one opens. */
function PanelList({ rows, dated, amount, empty }: { rows: DuskTransaction[]; dated?: boolean; amount: (item: DuskTransaction) => number; empty: string }) {
  const { money, day, go } = useKit()
  if (!rows.length) return <p className="text-ink-2">{empty}</p>
  return (
    <ul className="-mx-2">
      {rows.map((t) => (
        <li key={t.id}>
          <button type="button" onClick={() => go("transactions", t.id)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-start transition-colors duration-(--motion-fast) hover:bg-fill focus-ring-inset">
            <span className="min-w-0">
              <span className="block truncate">{t.name}</span>
              {dated && <span className="text-[13px] text-ink-2">{day(t.on)}</span>}
            </span>
            <span className="tabular-nums">{money(amount(t))}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function CategoryDetails({ category, month, onBudget }: { category: DuskCategory; month: string; onBudget?: (budget: number) => Promise<boolean> }) {
  const { spent, money, monthName, transactions, currency, locale } = useKit()
  const [value, setValue] = React.useState<number | null>(category.budget)
  const months = Array.from({ length: 6 }, (_, n) => shift(month, n - 5)).map((m) => ({ month: m, amount: Math.max(0, spent(m).get(category.id) ?? 0) }))
  const most = Math.max(1, category.budget, ...months.map((m) => m.amount))
  const rows = transactions.filter((t) => t.on.startsWith(month) && partsOf(t).some((p) => p.category === category.id))
  const usual = Math.round(sumOf(months.slice(0, 5).map((m) => m.amount)) / 5)
  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-3 pe-8">
        <Emoji category={category} />
        <h2 className="text-[20px] font-semibold">{category.name}</h2>
      </div>
      <figure>
        <div className="relative flex h-36 items-end gap-2">
          <span aria-hidden className="absolute inset-x-0 border-t border-dashed border-ink-3" style={{ bottom: `${(category.budget / most) * 100}%` }} />
          {months.map((m) => (
            <span key={m.month} title={`${monthName(m.month, true)}: ${money(m.amount)}`} className="flex-1 rounded-t-md transition-[height] duration-(--motion-slow) motion-reduce:transition-none" style={{ height: `${Math.max(1, (m.amount / most) * 100)}%`, backgroundColor: category.color, opacity: m.month === month ? 1 : 0.45 }}>
              <span className="sr-only">
                {monthName(m.month, true)}: {money(m.amount)}
              </span>
            </span>
          ))}
        </div>
        <div aria-hidden className="mt-2 flex gap-2 text-center text-[13px] text-ink-2">
          {months.map((m) => (
            <span key={m.month} className="flex-1">
              {monthName(m.month)}
            </span>
          ))}
        </div>
        <figcaption className="mt-3 text-[14px] text-ink-2">The dashed line is your budget. In the five months before you spent {money(usual, { round: true })} on average.</figcaption>
      </figure>
      {onBudget && (
        <form
          className="flex items-end gap-2"
          onSubmit={async (event) => {
            event.preventDefault()
            if (value === null || value === category.budget) return
            if (await onBudget(value)) say(`${category.name} has ${money(value, { round: true })} a month now`)
          }}
        >
          <Field className="flex-1">
            <FieldLabel htmlFor="category-budget">Budget a month</FieldLabel>
            <MoneyInput id="category-budget" trim currency={currency} locale={locale} value={value} onValueChange={setValue} className={tall} />
          </Field>
          <Button type="submit" aria-disabled={value === null || value === category.budget} className={cn(lead, tall)}>
            Save
          </Button>
        </form>
      )}
      <div>
        <h3 className="mb-1 font-medium">{monthName(month, true)}</h3>
        <PanelList rows={rows} dated amount={(t) => sumOf(partsOf(t).filter((p) => p.category === category.id).map((p) => p.amount))} empty="Nothing this month." />
      </div>
    </div>
  )
}

/* ---- Recurring and accounts ---- */

function Recurring() {
  const { money, day, categories, today, monthName } = useKit()
  const due = useDue()
  const out = due.filter((r) => r.amount < 0)
  const paid = sumOf(out.filter((r) => r.paid).map((r) => r.amount))
  const all = sumOf(out.map((r) => r.amount))
  const groups: [string, string, typeof due][] = [
    ["late", "Late", due.filter((r) => r.state === "late")],
    ["due", "Still to come", due.filter((r) => r.state === "due")],
    ["paid", "Done", due.filter((r) => r.state === "paid")],
  ]
  return (
    <>
      <Title name="Repeats" note={monthName(today.slice(0, 7), true)} />
      <div className={cn(card, "mb-5 p-5")}>
        <p className="mb-2 flex justify-between gap-3">
          <span>
            <strong className="text-[22px] font-semibold tabular-nums">{money(-paid, { round: true })}</strong> <span className="text-ink-2">of {money(-all, { round: true })} went out</span>
          </span>
          <span className="self-end text-ink-2 tabular-nums">{money(paid - all, { round: true })} to go</span>
        </p>
        <Bar share={all ? paid / all : 0} color="var(--brand)" label="Paid this month" />
      </div>
      {!due.length && (
        <EmptyState className={cn(card, "py-16")}>
          <EmptyStateTitle>Nothing repeats yet</EmptyStateTitle>
          <EmptyStateDescription>Rent, bills and pay show up here once they came twice.</EmptyStateDescription>
        </EmptyState>
      )}
      {groups.map(
        ([id, name, list]) =>
          list.length > 0 && (
            <section key={id} aria-labelledby={`rec-${id}`} className="mb-5">
              <h2 id={`rec-${id}`} className={cn("px-2 pb-1.5 text-[14px]", id === "late" ? "text-danger-ink" : "text-ink-2")}>
                {name}
              </h2>
              <ul className={cn(card, "divide-y divide-line-soft px-4")}>
                {list.map((r) => (
                  <li key={r.id} className="flex min-h-16 items-center gap-3">
                    <Emoji category={categories.find((c) => c.id === r.category)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r.name}</span>
                      <span className="text-[13px] text-ink-2">{r.paid ? `${r.amount > 0 ? "Came in" : "Paid"} ${day(r.paid.on)}` : r.state === "late" ? `Expected ${day(r.on)}` : day(r.on)}</span>
                    </span>
                    <span className={cn("tabular-nums", r.amount > 0 && "text-(--ok-ink)")}>{money(r.paid?.amount ?? r.amount, { sign: r.amount > 0 ? "always" : undefined })}</span>
                  </li>
                ))}
              </ul>
            </section>
          )
      )}
    </>
  )
}

function Accounts({ open, onOpen }: { open?: string; onOpen: (id: string) => void }) {
  const { accounts, money } = useKit()
  const total = sumOf(accounts.map((a) => (a.kind === "owed" ? -a.balance : a.balance)))
  return (
    <>
      <Title name="Accounts" note={`${money(total, { round: true })} net worth`} />
      {KINDS.map(([kind, name]) => {
        const list = accounts.filter((a) => a.kind === kind)
        return (
          list.length > 0 && (
            <section key={kind} aria-labelledby={`acc-${kind}`} className="mb-5">
              <h2 id={`acc-${kind}`} className="px-2 pb-1.5 text-[14px] text-ink-2">
                {name}
              </h2>
              <ul className={cn(card, "p-2")}>
                {list.map((a) => {
                  const low = Math.min(...a.history)
                  const high = Math.max(...a.history)
                  return (
                    <li key={a.id}>
                      <button type="button" aria-current={open === a.id || undefined} onClick={() => onOpen(a.id)} className="flex min-h-17 w-full items-center gap-4 rounded-2xl px-3 text-start transition-colors duration-(--motion-fast) hover:bg-fill focus-ring-inset aria-[current]:bg-fill">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{a.name}</span>
                          <span className="block truncate text-[13px] text-ink-2">
                            {a.bank}, ends in {a.digits}
                          </span>
                        </span>
                        <svg aria-hidden viewBox="0 0 90 30" preserveAspectRatio="none" className="h-8 w-24 overflow-visible max-sm:hidden">
                          <polyline fill="none" stroke="var(--brand)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" points={a.history.map((v, n) => `${(n / Math.max(1, a.history.length - 1)) * 90},${high > low ? 28 - ((v - low) / (high - low)) * 26 : 15}`).join(" ")} />
                        </svg>
                        <span className="w-28 text-end font-medium tabular-nums">{money(a.balance)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        )
      })}
    </>
  )
}

function AccountDetails({ account }: { account: DuskAccount }) {
  const { money, day, today, transactions, locale } = useKit()
  const rows = transactions.filter((t) => t.account === account.id).slice(0, 12)
  return (
    <div className="grid gap-5">
      <div className="pe-8">
        <h2 className="text-[20px] leading-tight font-semibold">{account.name}</h2>
        <p className="text-ink-2">
          {account.bank}, ends in {account.digits}
        </p>
        <p className="mt-3 text-[32px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{money(account.balance)}</p>
        <p className="mt-2 text-[13px] text-ink-2">Updated {day(account.updated.slice(0, 10))}</p>
      </div>
      <TrendChart className="h-36" label={`Balance of ${account.name}, last 90 days`} labels={account.history.map((_, n) => day(new Date(Date.parse(`${today}T00:00Z`) - (account.history.length - 1 - n) * 864e5).toISOString().slice(0, 10)))} lines={[{ name: "Balance", values: account.history, area: true }]} format={(value) => money(value, { round: true })} />
      {account.limit !== undefined && (
        <div>
          <p className="mb-1.5 flex justify-between gap-3 text-[14px]">
            <span className="text-ink-2">Used of your limit</span>
            <span className="tabular-nums">{formatPercent(account.balance / account.limit, { locale, digits: 0 })}</span>
          </p>
          <Bar share={account.balance / account.limit} label="Used of your limit" />
        </div>
      )}
      <div>
        <h3 className="mb-1 font-medium">Latest</h3>
        <PanelList rows={rows} amount={(t) => t.amount} empty="No transactions here." />
      </div>
    </div>
  )
}

export {
  DuskBudgetScreen,
  type DuskAccount,
  type DuskBudgetProps,
  type DuskCategory,
  type DuskChange,
  type DuskFix,
  type DuskPage,
  type DuskPart,
  type DuskRecurring,
  type DuskRule,
  type DuskTransaction,
}

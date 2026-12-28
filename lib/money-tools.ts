import { minorUnits } from "@/lib/block-utils"

/*
 * What the money screens share: writing an amount, splitting it so the parts
 * add up to the whole, and taking a rate of it. No React in here, so a server
 * component can import it too.
 *
 * Every amount is a whole number of the currency's smallest unit: cents for
 * dollars, yen for yen. Nothing here adds up fractions.
 */

export type MoneyFormat = {
  locale?: string
  /** "always" puts a plus before money that came in. */
  sign?: "auto" | "always" | "never"
  /** $1.2M in place of all of it. */
  compact?: boolean
  /** Leaves the cents out. */
  round?: boolean
}

const formats = new Map<string, Intl.NumberFormat>()

function formatFor(currency: string, { locale = "en-US", sign = "auto", compact, round }: MoneyFormat) {
  const key = [currency, locale, sign, compact, round].join()
  let format = formats.get(key)
  if (!format) {
    format = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      signDisplay: sign === "always" ? "exceptZero" : sign,
      ...(compact && { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }),
      ...(round && !compact && { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    })
    formats.set(key, format)
  }
  return format
}

/** A real minus sign, which is as wide as a plus. */
const minus = (text: string) => text.replace("-", "\u2212")

/** An amount in the smallest unit, as text: 125050 is $1,250.50 in USD. */
export function formatMoney(amount: number, currency: string, options: MoneyFormat = {}) {
  /* Adding zero turns a minus zero into a plain one. */
  return minus(formatFor(currency, options).format(amount / minorUnits(currency) + 0))
}

/** The same in two pieces, for a big number with small cents. `cents` is empty where the currency stands behind the number. */
export function moneyParts(amount: number, currency: string, options: MoneyFormat = {}) {
  const parts = formatFor(currency, options).formatToParts(amount / minorUnits(currency) + 0)
  const at = parts.findIndex((part) => part.type === "decimal")
  const text = (list: Intl.NumberFormatPart[]) => minus(list.map((part) => part.value).join(""))
  if (at < 0 || parts[parts.length - 1].type !== "fraction") return { whole: text(parts), cents: "" }
  return { whole: text(parts.slice(0, at)), cents: text(parts.slice(at)) }
}

/** A share as text: 0.1234 is 12.3%. */
export function formatPercent(share: number, { locale = "en-US", digits = 1, sign = false }: { locale?: string; digits?: number; sign?: boolean } = {}) {
  const format = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: sign ? "exceptZero" : "auto" })
  return minus(format.format(Number.isFinite(share) ? share + 0 : 0))
}

/** a * b / c on whole numbers, rounded once, half away from zero. It never passes through a fraction. */
export function scaleAmount(a: number, b: number, c: number) {
  if (!c) return 0
  const two = BigInt(2)
  const top = BigInt(Math.round(a)) * BigInt(Math.round(b)) * two
  const under = BigInt(Math.round(c))
  const half = top < 0 === under < 0 ? under : -under
  return Number((top + half) / (under * two))
}

/** A rate in hundredths of a percent, taken of an amount: 290 is 2.9%. */
export const takeRate = (amount: number, rate: number) => scaleAmount(amount, rate, 10_000)

/** Splits an amount by weight. The parts always add up to the amount: the cents that are left go to the largest remainders. */
export function splitAmount(amount: number, weights: number[]) {
  const whole = weights.reduce((sum, weight) => sum + weight, 0)
  if (!weights.length || whole <= 0) return weights.map(() => 0)
  const sign = amount < 0 ? -1 : 1
  const total = Math.abs(amount)
  const exact = weights.map((weight) => (total * weight) / whole)
  const parts = exact.map(Math.floor)
  const order = exact.map((value, n) => [value - parts[n], n] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  let left = total - parts.reduce((sum, part) => sum + part, 0)
  for (let n = 0; left !== 0; n = (n + 1) % order.length, left -= Math.sign(left)) parts[order[n][1]] += Math.sign(left)
  return parts.map((part) => part * sign + 0)
}

export const sumOf = (amounts: number[]) => amounts.reduce((sum, amount) => sum + amount, 0)

/** The number alone, without a currency or marks for thousands: 125050 is 1250.50 in USD. For a file, or to search in. */
export function plainAmount(amount: number, currency: string) {
  const unit = minorUnits(currency)
  return (amount / unit).toFixed(Math.round(Math.log10(unit)))
}

/**
 * Takes a pasted amount apart, however it was written: 1,250.50 and 1.250,50
 * are the same. `part` is what stands behind the decimal mark. A single mark
 * with three digits behind it is one for thousands, because that is how people
 * write 1,250. For a number with many decimals, `point` is the mark that is a
 * decimal one even then.
 */
export function readAmount(text: string, point?: string): { whole: string; part: string | null } {
  const clean = text.replace(/[^\d.,]/g, "").replace(/[.,]+$/, "")
  const at = Math.max(clean.lastIndexOf("."), clean.lastIndexOf(","))
  const mark = clean[at]
  const thousands = /^[1-9]\d{0,2}(?:,\d{3}|\.\d{3})$/.test(clean) && mark !== point
  if (at < 0 || clean.indexOf(mark) !== at || thousands) return { whole: clean.replace(/\D/g, ""), part: null }
  return { whole: clean.slice(0, at).replace(/\D/g, "") || "0", part: clean.slice(at + 1) }
}

/** What parts the thousands and what comes before the cents, in one language. */
export type AmountMarks = { group: string; point: string }

/** `open`: the decimals began with the mark for thousands, so it may still turn out to be one. */
export type TypedAmount = { whole: string; part: string | null; open?: boolean }

/* The last one is on Arabic keyboards. */
const isMark = (key?: string | null) => !!key && /^[.,\u066b]$/.test(key)

/**
 * Takes the text of a field apart after a key. A dot and a comma both start the
 * decimals, because some keyboards have only one of them. When it is the mark
 * for thousands and three digits follow, it was one after all: 12,50 is 12.50
 * and 1,250 is 1250. With more than two decimals nobody can tell, so there it
 * stays a decimal mark. `caret` is how many digits and marks stand before the
 * caret in what comes out.
 */
export function readTyped(
  text: string,
  { at = text.length, key, last, digits, marks, most }: { at?: number; /** What was typed, if it was one key. */ key?: string | null; last?: TypedAmount; digits: number; marks: AmountMarks; /** Digits before the decimal mark. */ most: number }
): TypedAmount & { caret: number } {
  const begins = isMark(key) && !(text.slice(0, at - 1) + text.slice(at)).includes(marks.point)
  const fixed = begins ? text.slice(0, at - 1) + marks.point + text.slice(at) : text
  const cut = fixed.indexOf(marks.point)
  const front = (cut < 0 ? fixed : fixed.slice(0, cut)).replace(/\D/g, "")
  const whole = front.replace(/^0+(?=\d)/, "") || (cut < 0 ? "" : "0")
  const solid = Array.from(fixed.slice(0, at)).filter((c) => /\d/.test(c) || c === marks.point).length
  /* A 0 that was put in front or taken away moves the caret with it. */
  const caret = Math.max(0, solid + whole.length - front.length)
  if (cut < 0) return { whole: whole.slice(0, most), part: null, caret }
  const part = fixed.slice(cut + 1).replace(/\D/g, "")
  const open = digits < 3 && (begins ? key === marks.group : !!last?.open)
  if (open && part.length === 3 && at === fixed.length && whole !== "0") return { whole: (whole + part).slice(0, most), part: null, caret }
  return { whole: whole.slice(0, most), part: part.slice(0, open ? 2 : digits), open, caret }
}

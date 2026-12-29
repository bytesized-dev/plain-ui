"use client"

import * as React from "react"

import { minorUnits } from "@/lib/block-utils"
import { readAmount, readTyped, type AmountMarks, type TypedAmount } from "@/lib/money-tools"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

/*
 * An amount that is typed. It groups the thousands while someone types, keeps
 * the caret behind the same digit, reads a pasted "1,250.50" or "1.250,50",
 * and hands you a whole number of the smallest unit, so nothing is rounded.
 */

function marksOf(locale: string): AmountMarks {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567.8)
  return { group: parts.find((p) => p.type === "group")?.value ?? ",", point: parts.find((p) => p.type === "decimal")?.value ?? "." }
}

const show = ({ whole, part }: TypedAmount, marks: AmountMarks) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, marks.group) + (part === null ? "" : marks.point + part)

/** Written either way, 1,250.50 or 1.250,50. Decimals there is no room for are cut off. */
function readPasted(text: string, digits: number, marks: AmountMarks) {
  /* The Arabic decimal mark is unambiguous, even with three digits after it. */
  const normalized = text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660))).replaceAll("٬", "").replaceAll("٫", ".")
  const { whole, part } = readAmount(normalized, text.includes("٫") ? "." : digits > 2 ? marks.point : undefined)
  return readTyped(digits && part !== null ? whole + marks.point + part : whole, { digits, marks, most: 15 - digits })
}

const amountOf = ({ whole, part }: TypedAmount, digits: number) => (whole ? Number(whole + (part ?? "").slice(0, digits).padEnd(digits, "0")) : null)

function textOf(value: number | null, digits: number, marks: AmountMarks, trim: boolean) {
  if (value === null || !Number.isFinite(value)) return ""
  const text = String(Math.abs(Math.round(value))).padStart(digits + 1, "0")
  const part = digits ? text.slice(-digits) : ""
  const kept = trim ? part.replace(/0+$/, "") : part
  return show({ whole: text.slice(0, text.length - digits), part: kept || null }, marks)
}

type MoneyInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  /** In the smallest unit, or null when it is empty. */
  value: number | null
  onValueChange: (value: number | null) => void
  currency?: string
  locale?: string
  /** Decimals to allow, for something that is not a currency, such as shares. `value` is then a whole number of the last one. */
  digits?: number
  /** Drops the zeros at the end when it is not being typed in: 5 and not 5.00. */
  trim?: boolean
  /** No box, no height and no size of its own: a large amount in the middle of a page. */
  bare?: boolean
}

function MoneyInput({
  value,
  onValueChange,
  currency = "USD",
  locale = "en-US",
  digits: asked,
  trim = false,
  bare = false,
  className,
  placeholder,
  ref,
  onPaste,
  onKeyDown,
  onBlur,
  ...props
}: MoneyInputProps) {
  const digits = asked ?? Math.round(Math.log10(minorUnits(currency)))
  const marks = React.useMemo(() => marksOf(locale), [locale])
  const input = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => input.current!, [])
  const caret = React.useRef<number | null>(null)
  const setting = `${digits} ${marks.group}${marks.point}`
  const [typed, setTyped] = React.useState<{ value: number | null; setting: string; text: string; now: TypedAmount } | null>(null)
  /* An app may keep an empty field as 0, or a 0 as empty. That is not a new amount in the middle of typing. */
  const same = !typed || typed.value === value || (!typed.value && !value)
  /* Somebody else set it, such as a button that fills it in, or the currency changed. */
  if (typed && (!same || typed.setting !== setting)) setTyped(null)

  React.useLayoutEffect(() => {
    if (caret.current === null || document.activeElement !== input.current) return
    input.current?.setSelectionRange(caret.current, caret.current)
    caret.current = null
  })

  function put(next: ReturnType<typeof readTyped>) {
    const text = show(next, marks)
    let at = 0
    for (let seen = 0; at < text.length && seen < next.caret; at += 1) if (/\d/.test(text[at]) || text[at] === marks.point) seen += 1
    caret.current = at
    const amount = amountOf(next, digits)
    setTyped({ value: amount, setting, text, now: next })
    if (amount !== value) onValueChange(amount)
  }

  /* Both of these still get keys and a paste, although nothing may change. */
  const locked = props.readOnly || props.disabled

  const shared = {
    type: "text",
    inputMode: digits ? "decimal" : "numeric",
    autoComplete: "off",
    value: typed?.text ?? textOf(value, digits, marks, trim),
    placeholder: placeholder ?? (digits && !trim ? `0${marks.point}${"0".repeat(digits)}` : "0"),
    onChange(event: React.ChangeEvent<HTMLInputElement>) {
      const { value: text, selectionStart } = event.target
      put(readTyped(text, { at: selectionStart ?? undefined, key: (event.nativeEvent as InputEvent).data, last: typed?.now, digits, marks, most: 15 - digits }))
    },
    onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
      onKeyDown?.(event)
      if (event.defaultPrevented || locked || event.key !== "Backspace") return
      /* Deleting a group mark takes the digit before it, or nothing would happen. */
      const at = event.currentTarget.selectionStart ?? 0
      if (at !== event.currentTarget.selectionEnd || !at || event.currentTarget.value[at - 1] !== marks.group) return
      event.preventDefault()
      const start = event.currentTarget.value.slice(0, at - 2)
      put(readTyped(start + event.currentTarget.value.slice(at), { at: start.length, digits, marks, most: 15 - digits }))
    },
    onPaste(event: React.ClipboardEvent<HTMLInputElement>) {
      onPaste?.(event)
      if (event.defaultPrevented || locked) return
      event.preventDefault()
      const next = readPasted(event.clipboardData.getData("text"), digits, marks)
      if (next.whole) put(next)
    },
    onBlur(event: React.FocusEvent<HTMLInputElement>) {
      setTyped(null)
      onBlur?.(event)
    },
  } as const

  if (!bare) return <Input ref={input} data-slot="money-input" className={cn("tabular-nums", className)} {...props} {...shared} />
  return (
    <input
      ref={input}
      data-slot="money-input"
      className={cn("max-w-full min-w-[1ch] rounded-sm bg-transparent text-ink tabular-nums [field-sizing:content] placeholder:text-ink-3 focus-ring disabled:opacity-60", className)}
      {...props}
      {...shared}
    />
  )
}

export { MoneyInput, type MoneyInputProps }

"use client"

import * as React from "react"

import { ParleyField } from "@/components/parley/ui/field"

type ParleyCard = { name: string; number: string; expires: string; cvc: string }

/* What the fields say. A form that speaks another language brings its own. */
const CARD_WORDS = {
  number: "Card number", expires: "Expires", code: "Security code", name: "Name on the card",
  numberWrong: "Check the number. A digit is wrong or missing.", numberMissing: "Write the card number.", expiresWrong: "Write it as MM / YY.", expired: "This card has expired.", codeWrong: "3 or 4 digits.", nameWrong: "Write the name on the card.",
}
type ParleyCardWords = typeof CARD_WORDS

/* Before you take real money, put the fields of your payment provider in place of these, so a card number never reaches your server. */
const digits = (text: string) => text.replace(/\D/g, "")
const showNumber = (text: string) => digits(text).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ")
const showExpires = (text: string) => {
  const all = digits(text).slice(0, 4)
  return all.length > 2 || (all.length === 2 && !text.endsWith("/")) ? `${all.slice(0, 2)}${all.length > 2 ? ` / ${all.slice(2)}` : ""}` : all
}

/* The last digit of a card number checks the others, so most typing mistakes are found before anything is sent. */
function realNumber(text: string) {
  const all = digits(text)
  if (all.length < 13) return false
  const sum = [...all].reverse().reduce((total, digit, n) => {
    const twice = n % 2 ? Number(digit) * 2 : Number(digit)
    return total + (twice > 9 ? twice - 9 : twice)
  }, 0)
  return sum % 10 === 0
}

function problemsIn(card: ParleyCard, words: ParleyCardWords, now = new Date()) {
  const problems: Partial<Record<keyof ParleyCard, string>> = {}
  const [month, year] = [Number(digits(card.expires).slice(0, 2)), 2000 + Number(digits(card.expires).slice(2))]
  if (!realNumber(card.number)) problems.number = digits(card.number) ? words.numberWrong : words.numberMissing
  if (digits(card.expires).length < 4 || month < 1 || month > 12) problems.expires = words.expiresWrong
  else if (new Date(year, month) <= now) problems.expires = words.expired
  if (digits(card.cvc).length < 3) problems.cvc = words.codeWrong
  if (!card.name.trim()) problems.name = words.nameWrong
  return problems
}

const NO_CARD: ParleyCard = { name: "", number: "", expires: "", cvc: "" }

/** The card someone types: its fields, what is wrong in them, and `check`, which says if it can be sent. */
function useCard(root: React.RefObject<HTMLElement | null>, words: ParleyCardWords = CARD_WORDS) {
  const [card, setCard] = React.useState(NO_CARD)
  const [problems, setProblems] = React.useState<ReturnType<typeof problemsIn>>({})

  /* Next can keep a page that was left. The card is not kept with it. */
  React.useLayoutEffect(() => () => setCard(NO_CARD), [])

  const field = (name: keyof ParleyCard, show = (text: string) => text) => ({
    name,
    value: card[name],
    error: problems[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setCard({ ...card, [name]: show(event.target.value) })
      if (problems[name]) setProblems({ ...problems, [name]: undefined })
    },
  })

  return {
    card,
    check() {
      const found = problemsIn(card, words)
      setProblems(found)
      const first = (["number", "expires", "cvc", "name"] as const).find((name) => found[name])
      if (first) root.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return !first
    },
    fields: (
      <>
        <ParleyField label={words.number} inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" {...field("number", showNumber)} />
        <div className="grid grid-cols-2 gap-4">
          <ParleyField label={words.expires} inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" {...field("expires", showExpires)} />
          <ParleyField label={words.code} inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" {...field("cvc", (text) => digits(text).slice(0, 4))} />
        </div>
        <ParleyField label={words.name} autoComplete="cc-name" maxLength={80} {...field("name")} />
      </>
    ),
  }
}

export { useCard, type ParleyCard, type ParleyCardWords }

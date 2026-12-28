"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import type { ParleyBillTo } from "@/components/parley/blocks/bill-to"
import { ParleySettingGroup, ParleySettingRow } from "@/components/parley/blocks/settings"
import type { ParleyCard } from "@/components/parley/blocks/card"
import { ParleyCardDialog } from "@/components/parley/blocks/checkout"
import { price } from "@/components/parley/blocks/plans"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"

type ParleyInvoice = { id: string; /** As an ISO date. */ date: string; /** In cents. */ amount: number; paid: boolean; /** What it is for. An amount under zero is taken off. */ lines?: { text: string; amount: number }[]; /** Who it was for on that day. */ to?: ParleyBillTo; /** What it was paid with, such as "Visa, ends in 4242". */ card?: string }
type ParleyBillingInfo = {
  plan: string
  cycle: "monthly" | "yearly"
  /** What the next payment is, in cents, and the day of it. Neither for a free plan. */
  amount?: number
  renewsAt?: string
  /** It was cancelled, and ends on `renewsAt`. */
  ending?: boolean
  /** Another plan that starts on `renewsAt`. */
  next?: { plan: string; cycle: "monthly" | "yearly"; seats: number; /** In cents. */ amount: number }
  card?: { brand: string; last4: string; expires: string }
  invoices: ParleyInvoice[]
  /** Who the next invoices are for. */
  to?: ParleyBillTo
}

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" })

/** The plan, the card and the invoices, with the way to cancel. */
function ParleyBilling({ billing, planName, nextName, onChangePlan, onCard, seats, onSeats, onCancel, onResume, onInvoice }: { billing: ParleyBillingInfo; planName: string; /** The name of the plan in `next`. */ nextName?: string; onChangePlan?: () => void; /** Saves another card. */ onCard?: (card: ParleyCard) => SaveAnswer; /** For a plan that is paid for each person. */ seats?: number; onSeats?: () => void; /** Opens the page to cancel on. */ onCancel?: () => void; /** The plan goes on, and nothing changes. */ onResume?: () => SaveAnswer; /** Opens one. */ onInvoice?: (invoice: ParleyInvoice) => void }) {
  const [changing, setChanging] = React.useState(false)
  const [resuming, setResuming] = React.useState(false)
  const paid = !!billing.renewsAt
  const date = billing.renewsAt && day.format(new Date(billing.renewsAt))
  return (
    <>
      {(billing.ending || billing.next) && (
        <ParleyNotice
          tone="warn"
          title={billing.ending ? `${planName} ends on ${date}` : `You go to ${nextName ?? "another plan"} on ${date}`}
          action={
            onResume && (
              <ParleyButton
                type="button"
                kind="outline"
                size="sm"
                pending={resuming}
                onClick={async () => {
                  setResuming(true)
                  const done = await attempt(onResume, "It did not work. Try again.")
                  setResuming(false)
                  if (!done.ok) toast.error(done.message)
                }}
              >
                {billing.ending ? "Keep my plan" : "Stay as I am"}
              </ParleyButton>
            )
          }
        >
          {billing.ending ? "Until then nothing changes. After it you are on Free." : `Until then nothing changes. Then you pay ${price(billing.next!.amount)} every ${billing.next!.cycle === "yearly" ? "year" : "month"}${billing.next!.seats > 1 ? ` for ${billing.next!.seats} people` : ""}.`}
        </ParleyNotice>
      )}
      <ParleySettingGroup title="Your plan">
        <ParleySettingRow title={planName} hint={!paid ? "You pay nothing." : billing.ending || billing.next ? `Paid until ${date}.` : `${price(billing.amount ?? 0)} on ${date}, then every ${billing.cycle === "yearly" ? "year" : "month"}.`}>
          {onChangePlan && <ParleyButton type="button" kind={paid ? "outline" : "solid"} onClick={onChangePlan}>{paid ? "Change plan" : "See the plans"}</ParleyButton>}
        </ParleySettingRow>
        {seats !== undefined && (
          <ParleySettingRow title={`${seats} ${seats === 1 ? "seat" : "seats"}`} hint="One for each person, invites too.">
            {onSeats && <ParleyButton type="button" kind="outline" onClick={onSeats}>Change seats</ParleyButton>}
          </ParleySettingRow>
        )}
        {billing.card && (
          <ParleySettingRow title={`${billing.card.brand}, ends in ${billing.card.last4}`} hint={`Expires ${billing.card.expires}`}>
            {onCard && <ParleyButton type="button" kind="outline" onClick={() => setChanging(true)}>Change card</ParleyButton>}
          </ParleySettingRow>
        )}
        {paid && !billing.ending && onCancel && (
          <ParleySettingRow title="Cancel the plan" hint={`You keep it until ${date}.`}>
            <ParleyButton type="button" kind="outline" className="text-danger-ink" onClick={onCancel}>Cancel plan</ParleyButton>
          </ParleySettingRow>
        )}
      </ParleySettingGroup>
      <ParleySettingGroup title="Invoices">
        {billing.invoices.length === 0 && <p className="py-3.5 text-ink-2">Your invoices show here after the first payment.</p>}
        {billing.invoices.map((invoice) => (
          <div key={invoice.id} className="flex min-w-0 items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate">{day.format(new Date(invoice.date))}</span>
              <span className="block truncate text-[13px] text-ink-2">{invoice.id}</span>
            </span>
            <ParleyTag tone={invoice.paid ? "ok" : "danger"}>{invoice.paid ? "Paid" : "Not paid"}</ParleyTag>
            <span className="w-20 text-end tabular-nums">{price(invoice.amount)}</span>
            {onInvoice && (
              <ParleyIconButton label={`Open invoice ${invoice.id}`} onClick={() => onInvoice(invoice)}>
                <ChevronRightIcon />
              </ParleyIconButton>
            )}
          </div>
        ))}
      </ParleySettingGroup>
      {onCard && <ParleyCardDialog open={changing} onOpenChange={setChanging} onCard={onCard} />}
    </>
  )
}

export { ParleyBilling, type ParleyBillingInfo, type ParleyInvoice }

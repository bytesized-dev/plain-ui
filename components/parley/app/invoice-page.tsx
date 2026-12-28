"use client"

import { useParams, useRouter } from "next/navigation"

import { SELLER } from "@/components/parley/app/options"
import { paths } from "@/components/parley/app/paths"
import { useParley } from "@/components/parley/app/store"
import { ParleyInvoiceScreen } from "@/components/parley/screens/invoice-screen"

function InvoicePage() {
  const id = String(useParams().id)
  const { data } = useParley()
  const router = useRouter()
  if (!data) return null
  const { account, billing } = data
  const invoice = billing.invoices.find((one) => one.id === id)
  const to = invoice?.to
  return (
    <ParleyInvoiceScreen
      invoice={invoice}
      from={SELLER}
      to={to ? [to.name || account.name, ...to.address.split("\n"), to.taxId, to.email].filter(Boolean) : [account.name, account.email]}
      card={invoice?.card}
      backHref={paths.settings("billing")}
      onNavigate={(href) => router.push(href)}
    />
  )
}

export { InvoicePage }

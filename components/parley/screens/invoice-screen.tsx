"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyInvoicePaper } from "@/components/parley/blocks/invoice"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"

/** One invoice, to read, to print or to save as a PDF from the print window. */
function ParleyInvoiceScreen({ invoice, backHref, onNavigate, ...paper }: Omit<React.ComponentProps<typeof ParleyInvoicePaper>, "invoice"> & { /** Leave it out when there is no such invoice. */ invoice?: React.ComponentProps<typeof ParleyInvoicePaper>["invoice"]; backHref: string; onNavigate?: (href: string) => void }) {
  return (
    <main className="min-h-dvh bg-page px-4 py-5 sm:px-8 print:p-0">
      <div className="mx-auto grid max-w-[760px] grid-cols-[minmax(0,1fr)] gap-6 pb-16 print:pb-0">
        <div className="flex items-center justify-between gap-3 print:hidden">
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)} className="-ms-3 flex h-10 w-fit items-center gap-2 rounded-[10px] px-3 text-ink-2 hover:bg-hover hover:text-ink focus-ring">
            <ArrowLeftIcon aria-hidden className="size-4" />
            Plan and billing
          </a>
          {invoice && <ParleyButton kind="outline" onClick={() => window.print()}>Print or save as PDF</ParleyButton>}
        </div>
        {invoice ? (
          <ParleyInvoicePaper {...paper} invoice={invoice} />
        ) : (
          <>
            <h1 className="sr-only">Invoice</h1>
            <ParleyEmpty title="There is no such invoice">Look at the list under Plan and billing.</ParleyEmpty>
          </>
        )}
      </div>
    </main>
  )
}

export { ParleyInvoiceScreen }

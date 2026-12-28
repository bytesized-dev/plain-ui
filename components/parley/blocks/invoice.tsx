import type { ParleyInvoice } from "@/components/parley/blocks/billing"
import { price } from "@/components/parley/blocks/plans"
import { ParleyMark } from "@/components/parley/ui/mark"
import { ParleyTag } from "@/components/parley/ui/tag"

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" })

/** One invoice as a sheet of paper, for the screen and for the printer. */
function ParleyInvoicePaper({ invoice, from, to, card }: { invoice: ParleyInvoice; /** You: your company, address and tax number, a line each. */ from: string[]; to: string[]; /** What it was paid with. */ card?: string }) {
  const lines = invoice.lines ?? [{ text: "Plan", amount: invoice.amount }]
  return (
    <article aria-label={`Invoice ${invoice.id}`} className="grid grid-cols-[minmax(0,1fr)] gap-9 rounded-(--card-radius) border border-line bg-surface p-6 sm:p-10 print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <ParleyMark className="text-[19px]" />
        <div className="grid justify-items-end gap-1.5 text-end">
          <h1 className="text-[22px] leading-tight font-medium tracking-[-0.02em]">Invoice {invoice.id}</h1>
          <p className="text-ink-2">{day.format(new Date(invoice.date))}</p>
          <ParleyTag tone={invoice.paid ? "ok" : "danger"}>{invoice.paid ? "Paid" : "Not paid"}</ParleyTag>
        </div>
      </header>
      <div className="grid gap-6 sm:grid-cols-2">
        {[["From", from], ["For", to]].map(([label, who]) => (
          <div key={String(label)} className="grid content-start gap-1">
            <h2 className="text-[13px] font-medium text-ink-2">{label}</h2>
            <address className="whitespace-pre-line not-italic wrap-anywhere">{(who as string[]).join("\n")}</address>
          </div>
        ))}
      </div>
      <table className="w-full text-start">
        <thead>
          <tr className="border-b border-line text-[13px] text-ink-2">
            <th scope="col" className="pb-2 text-start font-medium">What</th>
            <th scope="col" className="pb-2 text-end font-medium">Price</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, n) => (
            <tr key={n} className="border-b border-line">
              <td className="py-3 pe-4 wrap-anywhere">{line.text}</td>
              <td className="py-3 text-end whitespace-nowrap tabular-nums">{line.amount < 0 ? `-${price(-line.amount)}` : price(line.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="text-[16px] font-medium">
            <th scope="row" className="pt-4 text-start font-medium">In all</th>
            <td className="pt-4 text-end tabular-nums">{price(invoice.amount)}</td>
          </tr>
        </tfoot>
      </table>
      {invoice.paid && card && <p className="text-[13.5px] text-ink-2">Paid with {card}.</p>}
    </article>
  )
}

export { ParleyInvoicePaper }

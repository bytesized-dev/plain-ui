"use client"

import * as React from "react"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormReportPage } from "@/lib/form-answers"
import type { FormContent, FormReport } from "@/lib/form-model"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { PrinterIcon } from "@/components/icons/printer"
import { ParleyReport } from "@/components/parley/blocks/report"
import { ParleyReportEditor } from "@/components/parley/blocks/report-editor"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyMark } from "@/components/parley/ui/mark"
import { ParleySegment } from "@/components/parley/ui/segment"

/** Makes a report for other people: what it says on one side, the page they get on the other. */
function ParleyReportScreen({ report, page, content, link, by, backHref, onNavigate, onChange, onNewLink }: { report: FormReport; /** What people read now. Make it with `reportOf`. */ page: FormReportPage; content: FormContent; link: string; by?: string; backHref: string; onNavigate?: (href: string) => void; onChange: (change: Partial<FormReport>) => void; onNewLink: () => SaveAnswer }) {
  const [side, setSide] = React.useState<"edit" | "read">("edit")
  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
      <h1 className="sr-only">Report</h1>
      <div className="flex shrink-0 justify-center border-b border-line p-2 lg:hidden">
        <ParleySegment label="Show" options={[{ value: "edit", label: "Settings" }, { value: "read", label: "The report" }]} value={side} onValueChange={setSide} />
      </div>
      <div className={`min-h-0 overflow-y-auto border-line p-4 max-lg:flex-1 lg:block lg:w-[340px] lg:shrink-0 lg:border-e lg:p-5 ${side === "edit" ? "" : "max-lg:hidden"}`}>
        <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)} className="mb-5 inline-flex min-h-9 items-center gap-2 rounded-[9px] pe-2 text-ink-2 hover:text-ink focus-ring [&_svg]:size-4">
          <ArrowLeftIcon />
          Back to the answers
        </a>
        <ParleyReportEditor report={report} content={content} link={link} onChange={onChange} onNewLink={onNewLink} />
      </div>
      <section aria-label="The report" tabIndex={0} className={`min-h-0 min-w-0 flex-1 overflow-y-auto bg-canvas px-4 py-8 focus-ring-inset sm:px-8 ${side === "read" ? "" : "max-lg:hidden"}`}>
        <ParleyReport report={page} by={by} heading="h2" />
      </section>
    </main>
  )
}

/** The page behind the link of a report. It works without an account, and prints on paper. */
function ParleyReportPage({ page, by, badge }: { page: FormReportPage; by?: string; /** Shows the mark under it. */ badge?: boolean }) {
  return (
    <main className="min-h-dvh bg-canvas px-4 py-10 sm:px-8 sm:py-14 print:bg-transparent print:p-0">
      <ParleyReport report={page} by={by} />
      <footer className="mx-auto mt-8 flex max-w-[820px] flex-wrap items-center justify-between gap-3 text-[13px] text-ink-2 print:hidden">
        {badge ? <span className="inline-flex items-center gap-1.5">Made with <ParleyMark className="text-[14px]" /></span> : <span>These sums have no names in them.</span>}
        <ParleyButton kind="outline" size="sm" onClick={() => window.print()}>
          <PrinterIcon />
          Print it or save it as a PDF
        </ParleyButton>
      </footer>
    </main>
  )
}

export { ParleyReportPage, ParleyReportScreen }

"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { isWritten, reportable } from "@/lib/form-answers"
import { nameIn, type FormContent, type FormReport } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right"
import { RotateCcwIcon } from "@/components/icons/rotate-ccw"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyKind } from "@/components/parley/ui/kind"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"
import { CopyButton } from "@/components/ui/copy-button"

/** What a report says and shows, and its link. Everything here is seen in the report beside it at once. */
function ParleyReportEditor({ report, content, link, onChange, onNewLink, className }: { report: FormReport; content: FormContent; /** The whole address of the page. */ link: string; onChange: (change: Partial<FormReport>) => void; /** Makes another link, so the old one stops. */ onNewLink: () => SaveAnswer; className?: string }) {
  const [asking, setAsking] = React.useState(false)
  const questions = reportable(content)
  const kept = content.questions.length - questions.length
  const heading = "text-[13px] font-medium text-ink-2"
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-7", className)}>
      <section aria-label="The link" className="grid gap-3">
        <ParleySwitchRow label="Anyone with the link can read it" hint={report.on ? "It is always up to date." : "Off: only your team sees this page."} checked={report.on} onCheckedChange={(on) => onChange({ on })} />
        {report.on && (
          <>
            <p className="truncate rounded-[11px] bg-fill px-3.5 py-2.5 text-[13.5px]" title={link}>{link.replace(/^https?:\/\//, "")}</p>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={link} variant="outline" className="h-8 rounded-[9px] border-line-strong bg-surface px-3 text-[13px] font-medium shadow-none hover:bg-hover">Copy the link</CopyButton>
              <ParleyButton kind="outline" size="sm" asChild>
                <a href={link} target="_blank" rel="noreferrer">
                  Open it
                  <ArrowUpRightIcon />
                  <span className="sr-only">in a new tab</span>
                </a>
              </ParleyButton>
              <ParleyButton kind="quiet" size="sm" onClick={() => setAsking(true)}>
                <RotateCcwIcon />
                New link
              </ParleyButton>
            </div>
          </>
        )}
      </section>
      <section aria-label="What it says" className="grid gap-4">
        <h2 className={heading}>What it says</h2>
        <ParleyField label="Title" value={report.title} maxLength={120} onChange={(event) => onChange({ title: event.target.value })} />
        <ParleyTextArea label="A few words" placeholder="What people should know before they read it" value={report.text} maxLength={600} onChange={(event) => onChange({ text: event.target.value })} />
        <ParleySelect show label="Answers from" value={String(report.days ?? "all")} onValueChange={(days) => onChange({ days: days === "all" ? undefined : Number(days) })} options={[{ value: "all", label: "Any time" }, { value: "7", label: "The last 7 days" }, { value: "30", label: "The last 30 days" }, { value: "90", label: "The last 90 days" }]} />
      </section>
      <section aria-label="What it shows" className="grid gap-2">
        <h2 className={heading}>What it shows</h2>
        <ParleySwitchRow label="Numbers" hint="How many started and finished, by day." checked={report.numbers} onCheckedChange={(numbers) => onChange({ numbers })} />
        <ParleySwitchRow label="Written answers" hint="In their own words. Read them first: people may write names." checked={report.texts} onCheckedChange={(texts) => onChange({ texts })} />
      </section>
      <section aria-label="Questions" className="grid gap-2">
        <h2 className={heading}>Questions</h2>
        {questions.map((question) => {
          const off = !report.texts && isWritten(question) && question.kind !== "number"
          return (
            <div key={question.id} className="flex items-start gap-2.5">
              <ParleyKind kind={question.kind} className="mt-1" />
              <ParleySwitchRow
                className="flex-1"
                label={nameIn(question.title, content) || "A question with no words"}
                hint={off ? "Turn on written answers to show it." : undefined}
                disabled={off}
                checked={!off && !report.hide.includes(question.id)}
                onCheckedChange={(on) => onChange({ hide: on ? report.hide.filter((id) => id !== question.id) : [...report.hide, question.id] })}
              />
            </div>
          )
        })}
        {kept > 0 && <p className="pt-1 text-[13px] leading-snug text-ink-2">Names, emails, phone numbers, addresses and files are never in a report.</p>}
      </section>
      <ParleyConfirm open={asking} onOpenChange={setAsking} title="Make a new link?" description="The old link stops working for everyone who has it." action="Make a new link" onConfirm={onNewLink} />
    </div>
  )
}

export { ParleyReportEditor }

"use client"

import * as React from "react"

import { compare, splitBy, splitsOf, type FormComparison, type FormGroup } from "@/lib/form-answers"
import type { FormAnswer, FormContent } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyKind } from "@/components/parley/ui/kind"
import { ParleySelect } from "@/components/parley/ui/select"

const count = (n: number) => n.toLocaleString("en-US")
const part = (n?: number) => (n === undefined ? "None" : `${Math.round(n * 100)}%`)
const mean = (n?: number) => (n === undefined ? "None" : (Math.round(n * 10) / 10).toLocaleString("en-US"))
/* A share of fewer people than this says little. */
const FEW = 10

/** Groups of people side by side: how each of them answered every question. */
function ParleyCompare({ content, answers }: { content: FormContent; answers: FormAnswer[] }) {
  const splits = React.useMemo(() => splitsOf(content), [content])
  const [picked, setPicked] = React.useState(splits[0].id)
  const by = splits.some((one) => one.id === picked) ? picked : splits[0].id
  const groups = React.useMemo(() => splitBy(content, answers, by), [content, answers, by])
  const found = React.useMemo(() => compare(content, groups, by), [content, groups, by])
  const few = groups.filter((group) => group.answers.length < FEW)
  return (
    <section aria-label="Compare" className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ParleySelect show label="Put people in groups by" value={by} onValueChange={setPicked} options={splits.map((one) => ({ value: one.id, label: one.title || "A question with no words" }))} className="sm:max-w-[420px]" />
      {groups.length < 2 ? (
        <ParleyEmpty title="There is only one group">Pick something people answered in different ways.</ParleyEmpty>
      ) : (
        <>
          {few.length > 0 && <p className="text-[13.5px] text-ink-2">{few.length === 1 ? `“${few[0].label}” has only ${few[0].answers.length} ${few[0].answers.length === 1 ? "person" : "people"}` : `${few.length} of these groups have fewer than ${FEW} people`}, so read those numbers with care.</p>}
          {found.map((one) => (
            <Question key={one.question.id} one={one} groups={groups} />
          ))}
          {!found.length && <ParleyEmpty title="Nothing to compare yet">The other questions have no choices or numbers.</ParleyEmpty>}
        </>
      )}
    </section>
  )
}

function Question({ one, groups }: { one: FormComparison; groups: FormGroup[] }) {
  const { question, title, average, lines, answered } = one
  const top = average ? Math.max(...average.map((n) => Math.abs(n ?? 0))) : 1
  const rows = average ? [{ id: "average", label: "On average", shares: average }] : (lines ?? [])
  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
      <h3 className="flex items-start gap-3 text-[15px] leading-snug font-medium">
        <ParleyKind kind={question.kind} />
        <span className="min-w-0 pt-0.5 wrap-anywhere">{title}</span>
      </h3>
      <div tabIndex={0} role="region" aria-label={`Table: ${title}`} className="overflow-x-auto rounded-[10px] focus-ring-inset">
        <table className="w-full table-fixed border-separate border-spacing-x-3 border-spacing-y-0 text-start" style={{ minWidth: 150 + groups.length * 120 }}>
          <thead>
            <tr className="align-bottom text-[13px] text-ink-2">
              <td className="w-[30%]" />
              {groups.map((group, n) => (
                <th key={group.id} scope="col" className="pb-1.5 text-start font-normal">
                  <span className="line-clamp-2 text-ink wrap-anywhere" title={group.label}>{group.label}</span>
                  {count(answered[n])} answered
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row" className="border-t border-line py-2 text-start leading-snug font-normal wrap-anywhere">{row.label}</th>
                {row.shares.map((share, n) => {
                  const best = share !== undefined && share > 0 && share === Math.max(...row.shares.map((other) => other ?? 0))
                  return (
                    <td key={groups[n].id} className="border-t border-line py-2">
                      <span className={cn("block tabular-nums", best && "font-medium")}>{average ? mean(share) : part(share)}</span>
                      <span aria-hidden className="mt-1 block h-2 rounded-e-[4px] bg-fill">
                        <span className="block h-full rounded-e-[4px] bg-brand forced-colors:bg-[CanvasText]" style={{ width: `${top ? (Math.abs(share ?? 0) / top) * 100 : 0}%` }} />
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export { ParleyCompare }

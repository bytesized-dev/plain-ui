"use client"

import * as React from "react"

import { isSilent, nameIn, summarize, type FormAnswer, type FormBar, type FormContent, type FormKind, type FormSummary } from "@/lib/form-model"
import { ParleyButton } from "@/components/parley/ui/button"
import { kindInfo } from "@/components/parley/ui/kind"

const count = (n: number) => n.toLocaleString("en-US")
const part = (n: number) => `${Math.round(n * 100)}%`
const TEXTS = 5
type Pick = { about: string; id: string; label: string }

/** What people said, question by question. Press a line to see only the people who said that. */
function ParleyResults({ content, answers, onPick, onOpen }: { content: FormContent; answers: FormAnswer[]; onPick?: (pick: Pick) => void; /** Opens the answer that a text is from. */ onOpen?: (id: string) => void }) {
  const sums = React.useMemo(() => content.questions.filter((question) => !isSilent(question.kind)).map((question) => ({ id: question.id, kind: question.kind, title: nameIn(question.title, content), summary: summarize(question, answers) })), [content, answers])
  return (
    <ol className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {sums.map((one, n) => (
        <li key={one.id}>
          <ParleyResult {...one} n={n + 1} onPick={onPick} onOpen={onOpen} />
        </li>
      ))}
    </ol>
  )
}

/** What people said to one question. It only needs the sums, so a server can make them. */
function ParleyResult({ id: about, kind, n, title, summary, onPick, onOpen }: { id: string; kind: FormKind; n: number; title: string; summary: FormSummary; onPick?: (pick: Pick) => void; onOpen?: (id: string) => void }) {
  const [all, setAll] = React.useState(false)
  const { Icon } = kindInfo(kind)
  const { answered, average, total, bars, rows, texts } = summary
  const canPick = onPick && kind !== "rank"
  return (
    <section aria-label={title} className="grid gap-4 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
      <header className="flex items-start gap-3">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-(--tint) text-(--tint-ink) [&_svg]:size-4">
          <Icon play="none" />
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <h3 className="text-[15px] font-medium wrap-anywhere">
            {n}. {title || "A question with no words"}
          </h3>
          <p className="text-[13px] text-ink-2">
            {count(answered)} answered{kind === "rank" && answered > 0 && ". The number is the usual place, 1 is first"}
          </p>
        </div>
        {average !== undefined && answered > 0 && (
          <p className="text-end leading-tight">
            <span className="block text-[20px] font-medium">{(Math.round(average * 10) / 10).toLocaleString("en-US")}</span>
            <span className="text-[13px] text-ink-2">on average</span>
          </p>
        )}
        {total && (
          <p className="text-end leading-tight">
            <span className="block text-[20px] font-medium">{total}</span>
            <span className="text-[13px] text-ink-2">in total</span>
          </p>
        )}
      </header>
      {answered === 0 ? (
        <p className="text-ink-2">Nobody answered this yet.</p>
      ) : rows ? (
        <Grid rows={rows} label={title} />
      ) : bars ? (
        <ul className="grid gap-1">
          {bars.map((bar) => (
            <li key={bar.id}>
              {canPick ? (
                <button type="button" disabled={!bar.count} onClick={() => onPick({ about, id: bar.id, label: `${title}: ${bar.label}` })} className="block w-full cursor-pointer rounded-[8px] px-2 py-1.5 text-start hover:bg-hover focus-ring disabled:cursor-default disabled:hover:bg-transparent">
                  <Bar bar={bar} />
                </button>
              ) : (
                <div className="px-2 py-1.5">
                  <Bar bar={bar} place={kind === "rank"} />
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : !texts?.length ? null : (
        <>
          <ul className="grid divide-y divide-line rounded-[12px] bg-fill px-3.5">
            {(all ? texts : texts.slice(0, TEXTS)).map((one) => (
              <li key={one.id}>
                {onOpen ? (
                  <button type="button" onClick={() => onOpen(one.id)} className="block w-full cursor-pointer rounded-[6px] py-2.5 text-start leading-snug wrap-anywhere underline-offset-4 hover:underline focus-ring">
                    {one.text}
                  </button>
                ) : (
                  <p className="py-2.5 leading-snug wrap-anywhere">{one.text}</p>
                )}
              </li>
            ))}
          </ul>
          {texts.length > TEXTS && (
            <ParleyButton kind="quiet" size="sm" className="w-fit" onClick={() => setAll(!all)}>
              {all ? "Show fewer" : `Show all ${count(texts.length)}`}
            </ParleyButton>
          )}
        </>
      )}
    </section>
  )
}

/** One hue, with the words and the numbers beside it, so nothing is told by colour alone. */
function Bar({ bar, place = false }: { bar: FormBar; place?: boolean }) {
  return (
    <span className="grid gap-1.5">
      <span className="flex items-baseline justify-between gap-4 leading-snug">
        <span className="min-w-0 wrap-anywhere">{bar.label}</span>
        <span className="shrink-0 text-[13px] text-ink-2 tabular-nums">
          {place ? (
            bar.count || "No place"
          ) : (
            <>
              <span className="text-ink">{part(bar.share)}</span>, {count(bar.count)}
            </>
          )}
        </span>
      </span>
      <span aria-hidden className="block h-2 rounded-e-[4px] bg-fill">
        <span className="block h-full rounded-e-[4px] bg-brand forced-colors:bg-[CanvasText]" style={{ width: `${bar.share * 100}%` }} />
      </span>
    </span>
  )
}

/** Each line of a grid with the share of every answer. A stronger colour is a bigger share. */
function Grid({ rows, label }: { rows: { label: string; bars: FormBar[] }[]; label: string }) {
  return (
    <div tabIndex={0} role="region" aria-label={`Table: ${label}`} className="overflow-x-auto rounded-[10px] focus-ring-inset">
      <table className="w-full min-w-[420px] border-separate border-spacing-0.5 text-center text-[13px]">
        <thead>
          <tr>
            <td />
            {rows[0]?.bars.map((bar) => (
              <th key={bar.id} scope="col" className="px-1.5 pb-1.5 align-bottom font-normal text-ink-2">{bar.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="max-w-44 py-2 pe-3 text-start font-normal">{row.label}</th>
              {row.bars.map((bar) => (
                <td key={bar.id} title={`${count(bar.count)} people`} className="rounded-[4px] px-1.5 py-2 text-ink tabular-nums" style={{ background: `color-mix(in srgb, var(--brand) ${Math.round(bar.share * 45)}%, var(--fill))` }}>
                  {part(bar.share)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { ParleyResult, ParleyResults, type Pick as ParleyPick }

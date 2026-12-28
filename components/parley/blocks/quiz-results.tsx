"use client"

import * as React from "react"

import { quizOf } from "@/lib/form-answers"
import { nameIn, sayRight, type FormAnswer, type FormContent } from "@/lib/form-model"

const part = (n: number) => `${Math.round(n * 100)}%`

/** How a quiz went: the average, how the points are spread, who ended where, and the questions that are hardest. */
function ParleyQuizResults({ content, answers }: { content: FormContent; answers: FormAnswer[] }) {
  const quiz = React.useMemo(() => quizOf(content, answers), [content, answers])
  const byPicks = content.quiz?.by === "picks"
  const tallest = Math.max(1, ...quiz.spread.map((one) => one.count))
  const wide = (quiz.spread[1]?.score ?? 1) - (quiz.spread[0]?.score ?? 0)
  const unit = content.quiz?.by === "right" ? "right" : "points"
  const best = quiz.spread.filter((one) => one.score + wide > quiz.most).reduce((sum, one) => sum + one.count, 0)
  if (!quiz.finished) return <p className="rounded-(--card-radius) border border-line bg-surface p-5 text-ink-2">Nobody finished the quiz yet.</p>
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {!byPicks && (
        <section aria-label="Points" className="rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            {[
              { label: "Finished it", value: quiz.finished.toLocaleString("en-US") },
              { label: `On average, of ${quiz.most} ${unit}`, value: (Math.round(quiz.average * 10) / 10).toLocaleString("en-US") },
              ...(wide === 1 ? [{ label: "Got all of it", value: part(best / quiz.finished) }] : []),
            ].map((tile) => (
              <div key={tile.label} className="flex flex-col-reverse justify-end gap-1">
                <dt className="text-[13px] text-ink-2">{tile.label}</dt>
                <dd className="text-[24px] leading-tight font-medium tracking-[-0.02em]">{tile.value}</dd>
              </div>
            ))}
          </dl>
          <ol aria-label={`How many people got how many ${unit}`} className="mt-6 flex h-44 items-stretch gap-1.5 sm:gap-2.5">
            {quiz.spread.map((one) => {
              const name = wide === 1 ? String(one.score) : `${one.score}–${one.score + wide - 1}`
              return (
                <li key={one.score} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5 text-[13px] tabular-nums">
                  <span className="text-ink-2"><span className="sr-only">{`${name} ${unit}: `}</span>{one.count}</span>
                  <span aria-hidden style={{ height: `${(one.count / tallest) * 72}%` }} className="min-h-0.5 w-full max-w-16 rounded-t-[6px] bg-brand" />
                  <span aria-hidden className="truncate text-ink-2">{name}</span>
                </li>
              )
            })}
          </ol>
        </section>
      )}
      {quiz.endings.length > 1 && (
        <section aria-label="Where they ended" className="grid gap-4 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
          <h3 className="text-[15px] font-medium">Where they ended</h3>
          <ul className="grid gap-3">
            {quiz.endings.map((one) => (
              <Line key={one.id} name={one.title || "An ending with no words"} share={one.count / quiz.finished} aside={`${one.count}, ${part(one.count / quiz.finished)}`} />
            ))}
          </ul>
        </section>
      )}
      {quiz.questions.length > 0 && (
        <section aria-label="Each question" className="grid gap-4 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
          <div>
            <h3 className="text-[15px] font-medium">Each question</h3>
            <p className="text-[13px] text-ink-2">The hardest one is first.</p>
          </div>
          <ol className="grid gap-5">
            {quiz.questions.map(({ question, answered, right, instead }) => (
              <Line key={question.id} name={nameIn(question.title, content) || "A question with no words"} share={answered ? right / answered : 0} aside={answered ? `${part(right / answered)} right` : "No answers"}>
                The right answer is “{sayRight(question)}”.{instead && ` ${instead.count} said “${instead.label}” instead.`}
              </Line>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

function Line({ name, share, aside, children }: { name: string; share: number; aside: string; children?: React.ReactNode }) {
  return (
    <li className="grid gap-1.5 leading-snug">
      <div className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 wrap-anywhere">{name}</span>
        <span className="shrink-0 text-[13px] text-ink-2 tabular-nums">{aside}</span>
      </div>
      <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-fill">
        <span style={{ width: `${share * 100}%` }} className="block h-full rounded-full bg-brand" />
      </span>
      {children && <p className="text-[13px] text-ink-2">{children}</p>}
    </li>
  )
}

export { ParleyQuizResults }

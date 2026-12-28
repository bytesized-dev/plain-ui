"use client"

import * as React from "react"

import { canBeRight, nameIn, readNumber, type FormContent, type FormEnding, type FormQuestion, type FormQuiz } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ParleyChips, ParleyChoice } from "@/components/parley/ui/chips"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyKind } from "@/components/parley/ui/kind"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"

const WAYS = [
  { id: "none", label: "No quiz", hint: "Everyone ends where the rules say" },
  { id: "right", label: "Right answers", hint: "Each right one counts as 1" },
  { id: "points", label: "Points", hint: "Each choice gives its own points" },
  { id: "picks", label: "A type", hint: "The ending that was picked most" },
]
const NOWHERE = "none"

/** A whole number that can be empty while someone types. */
function Points({ label, value, onValue, hideLabel }: { label: string; value?: number; onValue: (value?: number) => void; hideLabel?: boolean }) {
  const [typed, setTyped] = React.useState<string>()
  return (
    <ParleyField
      label={label}
      hideLabel={hideLabel}
      inputMode="numeric"
      value={typed ?? value ?? ""}
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        const text = event.target.value.replace(/(?!^-)\D/g, "").slice(0, 7)
        setTyped(text)
        onValue(/\d/.test(text) ? Number(text) : undefined)
      }}
      onBlur={() => setTyped(undefined)}
      className="w-20"
    />
  )
}

/**
 * Makes a quiz of a form: what decides the result, the right answer or the points of
 * each question, and which ending is for whom.
 */
function ParleyQuizSetup({ content, onEdit }: { content: FormContent; onEdit: (content: FormContent, key?: string) => void }) {
  const { quiz, questions, endings } = content
  const by = quiz?.by
  const asked = questions.filter((one) => (by === "right" ? canBeRight(one.kind) : one.kind !== "rank" && one.kind !== "grid" && !!one.options))
  const editQuiz = (change: Partial<FormQuiz>) => onEdit({ ...content, quiz: { ...quiz!, ...change } })
  const editQuestion = (id: string, change: Partial<FormQuestion>, key?: string) => onEdit({ ...content, questions: questions.map((one) => (one.id === id ? { ...one, ...change } : one)) }, key && `${id}-${key}`)
  const editEnding = (id: string, change: Partial<FormEnding>, key?: string) => onEdit({ ...content, endings: endings.map((one) => (one.id === id ? { ...one, ...change } : one)) }, key && `${id}-${key}`)

  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <h2 className="text-[17px] font-medium">What decides the result</h2>
        <ParleyChoice
          label="What decides the result"
          value={by ?? "none"}
          onValueChange={(next) => onEdit({ ...content, quiz: next === "none" ? undefined : { ...quiz, by: next as FormQuiz["by"], ...(next === "right" && !quiz && { tell: true, review: true }) } })}
          chips={WAYS}
          className="grid sm:grid-cols-2"
        />
        {by === "right" && (
          <div className="grid gap-1">
            <ParleySwitchRow label="Say it right away" hint="After each question they see if it was right, and why." checked={!!quiz?.tell} onCheckedChange={(tell) => editQuiz({ tell: tell || undefined })} />
            <ParleySwitchRow label="Show all answers at the end" hint="What they said, beside the right one." checked={!!quiz?.review} onCheckedChange={(review) => editQuiz({ review: review || undefined })} />
          </div>
        )}
      </section>
      {by && (
        <section className="grid gap-3">
          <h2 className="text-[17px] font-medium">{by === "right" ? "The right answers" : by === "points" ? "What each choice gives" : "What each choice speaks for"}</h2>
          {!asked.length && <p className="rounded-[14px] bg-fill p-4 text-ink-2">{by === "right" ? "Add a question with choices, yes or no, a short text or a number. Then say here what is right." : "Add a question with choices first."}</p>}
          <ol className="grid gap-3">
            {asked.map((question) => (
              <li key={question.id} className="grid gap-3 rounded-(--card-radius) border border-line bg-surface p-4">
                <div className="flex items-center gap-3">
                  <ParleyKind kind={question.kind} />
                  <h3 className="min-w-0 font-medium wrap-anywhere">
                    {questions.indexOf(question) + 1}. {nameIn(question.title, content) || "A question with no words"}
                  </h3>
                </div>
                {by === "right" ? (
                  <>
                    <Right question={question} onRight={(right, key) => editQuestion(question.id, { right: right.length ? right : undefined }, key)} />
                    {!!question.right?.length && <ParleyTextArea label="Why it is right" maxLength={300} placeholder="One line is enough" value={question.explain ?? ""} onChange={(event) => editQuestion(question.id, { explain: event.target.value || undefined }, "explain")} inputClassName="min-h-10" />}
                  </>
                ) : (
                  <ul className="grid gap-1.5">
                    {question.options!.map((option, n) => {
                      const label = option.label || `Choice ${n + 1}`
                      const change = (next: Partial<typeof option>, key?: string) => editQuestion(question.id, { options: question.options!.with(n, { ...option, ...next }) }, key)
                      return (
                        <li key={option.id} className={cn("grid items-center gap-x-3 gap-y-1", by === "points" ? "grid-cols-[minmax(0,1fr)_auto]" : "sm:grid-cols-2")}>
                          <span className="wrap-anywhere">{label}</span>
                          {by === "points" ? (
                            <Points hideLabel label={`Points for ${label}`} value={option.points ?? 0} onValue={(points) => change({ points: points ?? 0 }, `points-${n}`)} />
                          ) : (
                            <ParleySelect label={`${label} speaks for`} value={option.leads && endings.some((one) => one.id === option.leads) ? option.leads : NOWHERE} onValueChange={(next) => change({ leads: next === NOWHERE ? undefined : next })} options={[{ value: NOWHERE, label: "No ending" }, ...endings.map((one) => ({ value: one.id, label: nameIn(one.title, content) || "An ending with no words" }))]} className="w-full" />
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      {(by === "right" || by === "points") && (
        <section className="grid gap-3">
          <h2 className="text-[17px] font-medium">Who gets which ending</h2>
          <p className="text-ink-2">{endings.length > 1 ? "Everyone gets the highest one they reach. Leave one empty for everyone below." : "Add a second ending under Questions, and people get the one that fits them."}</p>
          {endings.length > 1 && (
            <ul className="grid gap-2">
              {endings.map((ending) => {
                const name = nameIn(ending.title, content) || "An ending with no words"
                return (
                  <li key={ending.id} className="flex items-center gap-3 rounded-[14px] bg-fill p-3">
                    <span className="min-w-0 flex-1 font-medium wrap-anywhere">{name}</span>
                    <span className="text-ink-2">from</span>
                    <Points hideLabel label={`${name} starts at`} value={ending.from} onValue={(from) => editEnding(ending.id, { from }, "from")} />
                    <span className="text-ink-2">{by === "right" ? "right" : "points"}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}

function Right({ question, onRight }: { question: FormQuestion; onRight: (right: string[], key?: string) => void }) {
  const right = question.right ?? []
  const label = "The right answer"
  /* What was typed is kept as it is, so a comma at the end can stand there while the next word comes. */
  const [typed, setTyped] = React.useState<string>()
  if (question.kind === "yesno") return <ParleyChoice label={label} value={right[0] ?? ""} onValueChange={(next) => onRight([next])} chips={[{ id: "true", label: "Yes" }, { id: "false", label: "No" }]} />
  if (question.options) {
    const chips = question.options.map((one, n) => ({ id: one.id, label: one.label || `Choice ${n + 1}` }))
    const known = right.filter((id) => chips.some((one) => one.id === id))
    return question.many ? <ParleyChips label="The right answers" value={known} onValueChange={onRight} chips={chips} /> : <ParleyChoice label={label} value={known[0] ?? ""} onValueChange={(next) => onRight([next])} chips={chips} />
  }
  return (
    <ParleyField
      label={label}
      hint={question.kind === "text" ? "Put a comma between two that both count." : undefined}
      inputMode={question.kind === "number" ? "decimal" : undefined}
      value={typed ?? right.join(", ")}
      error={question.kind === "number" && right[0] && readNumber(right[0]) === undefined ? "Write a number." : undefined}
      onChange={(event) => {
        setTyped(event.target.value)
        onRight((question.kind === "number" ? [event.target.value] : event.target.value.split(",")).map((one) => one.trim()).filter(Boolean), "right")
      }}
      onBlur={() => setTyped(undefined)}
    />
  )
}

export { ParleyQuizSetup }

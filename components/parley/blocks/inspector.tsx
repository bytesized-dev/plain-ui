"use client"

import * as React from "react"

import { amountText, readAmount } from "@/lib/block-utils"
import { ADDRESS_PARTS, CONTACT_PARTS, hasOptions, isSilent, zoneHere, type FormContent, type FormEnding, type FormQuestion } from "@/lib/form-model"
import { wordsFor } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { CopyIcon } from "@/components/icons/copy"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyActs } from "@/components/parley/blocks/acts"
import { ParleyInsert } from "@/components/parley/blocks/insert"
import { ParleyRules } from "@/components/parley/blocks/rules"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChips } from "@/components/parley/ui/chips"
import { ParleyField } from "@/components/parley/ui/field"
import { kindInfo, ParleyKind } from "@/components/parley/ui/kind"
import { ParleySegment } from "@/components/parley/ui/segment"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"

/* What was typed stays until the field is left, so a "-" can stand there before its number does. */
function useWhole(value: number | undefined, onValue: (value?: number) => void, max = 1e9) {
  const [typed, setTyped] = React.useState<string>()
  return {
    inputMode: "numeric" as const,
    value: typed ?? value ?? "",
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const text = event.target.value.replace(/(?!^-)\D/g, "")
      const number = Number(text)
      const known = text !== "" && Number.isFinite(number)
      setTyped(known && number > max ? String(max) : text)
      onValue(known ? Math.min(max, number) : undefined)
    },
    onBlur: () => setTyped(undefined),
  }
}

/** A whole number someone types. Empty means there is none. */
function NumberField({ label, value, onValue, min, max, hint }: { label: string; value?: number; onValue: (value?: number) => void; min?: number; max?: number; hint?: string }) {
  const field = useWhole(value, onValue, max)
  return (
    <ParleyField
      label={label}
      hint={hint}
      placeholder="None"
      {...field}
      onBlur={() => {
        field.onBlur()
        if (value !== undefined && min !== undefined && value < min) onValue(min)
      }}
    />
  )
}

/** The points of one choice. Empty counts as 0. */
function PointsField({ value, onValue }: { value: number; onValue: (value: number) => void }) {
  return (
    <input
      {...useWhole(value, (points) => onValue(points ?? 0))}
      onFocus={(event) => event.target.select()}
      className="h-8 w-16 rounded-lg border border-line-field bg-field px-2 text-end text-[16px] tabular-nums outline-none focus-ring md:text-[14px]"
    />
  )
}

/**
 * The settings of the part that is open: what kind of question it is, what
 * counts as an answer, and where it goes then. For the welcome and for an ending
 * it shows theirs.
 */
function ParleyInspector({ content, selected, onEdit, onKind, onCopy, onDelete, className }: { content: FormContent; /** "welcome", or the id of a question or an ending. */ selected: string; onEdit: (content: FormContent, key?: string) => void; /** Opens the list of kinds. */ onKind: () => void; onCopy: () => void; onDelete: () => void; className?: string }) {
  const [tab, setTab] = React.useState<"question" | "then">("question")
  const at = content.questions.findIndex((one) => one.id === selected)
  const question = content.questions[at]
  const ending = content.endings.find((one) => one.id === selected)
  const jumps = (question?.rules?.length ?? 0) + (question?.next ? 1 : 0) + (question?.acts?.length ?? 0)

  function editQuestion(change: Partial<FormQuestion>, key?: string) {
    onEdit({ ...content, questions: content.questions.map((one) => (one.id === selected ? { ...one, ...change } : one)) }, key && `${selected}-${key}`)
  }
  const editEnding = (change: Partial<FormEnding>, key?: string) => onEdit({ ...content, endings: content.endings.map((one) => (one.id === selected ? { ...one, ...change } : one)) }, key && `${selected}-${key}`)

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-5", className)}>
      {selected === "welcome" && (
        <>
          <h2 className="text-[15px] font-semibold">The welcome</h2>
          <p className="text-ink-2">It comes before the first question. Say who asks, what for, and how long it takes. More people finish when they know.</p>
          <Remove label="Take the welcome out" onDelete={onDelete} />
        </>
      )}
      {question && (
        <>
          <button type="button" onClick={onKind} aria-label={`Kind of question: ${kindInfo(question.kind).label}. Change it`} className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[12px] border border-line-strong bg-surface p-2 pe-3 text-start hover:bg-hover focus-ring">
            <ParleyKind kind={question.kind} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-medium">{kindInfo(question.kind).label}</span>
              <span className="block truncate text-[13px] text-ink-2">{kindInfo(question.kind).hint}</span>
            </span>
            <ChevronDownIcon aria-hidden play="none" className="size-4 text-ink-2" />
          </button>
          <ParleySegment label="Settings of the question" options={[{ value: "question", label: "Question" }, { value: "then", label: jumps ? `Then (${jumps})` : "Then" }]} value={tab} onValueChange={setTab} />
          {tab === "then" ? (
            <>
              <ParleyRules key={question.id} content={content} question={question} onQuestion={editQuestion} />
              <section className="grid gap-3 border-t border-line pt-5">
                <h3 className="text-[13px] font-medium text-ink-2">What else happens</h3>
                <ParleyActs content={content} question={question} onQuestion={editQuestion} />
              </section>
            </>
          ) : (
            <>
              <Settings key={question.id} question={question} content={content} first={at === 0} onQuestion={editQuestion} />
              {at > 0 && <ParleyInsert content={content} before={at} onPick={(id) => editQuestion({ title: `${question.title.trimEnd()} {{${id}}}` })} />}
              <div className="flex gap-2 border-t border-line pt-4">
                <ParleyButton kind="outline" className="flex-1" onClick={onCopy}>
                  <CopyIcon />
                  Copy
                </ParleyButton>
                <ParleyButton kind="outline" className="flex-1 text-danger-ink" onClick={onDelete}>
                  <TrashIcon />
                  Delete
                </ParleyButton>
              </div>
            </>
          )}
        </>
      )}
      {ending && (
        <>
          <h2 className="text-[15px] font-semibold">Ending</h2>
          <ParleySwitchRow label="A button" hint="Such as a way back to your site." checked={!!ending.button} onCheckedChange={(on) => editEnding({ button: on ? { label: "Back to the site", href: "" } : undefined })} />
          {ending.button && (
            <>
              <ParleyField label="Words on it" value={ending.button.label} maxLength={40} onChange={(event) => editEnding({ button: { ...ending.button!, label: event.target.value } }, "label")} />
              <ParleyField label="Where it goes" type="url" inputMode="url" placeholder="https://example.com" value={ending.button.href} error={ending.button.href && !/^(https?:\/\/|mailto:|tel:|\/)\S+$|^[^\s/:]+\.\S+$/i.test(ending.button.href) ? "Write a whole address, such as https://example.com." : undefined} onChange={(event) => editEnding({ button: { ...ending.button!, href: event.target.value.trim() } }, "href")} />
            </>
          )}
          <ParleySwitchRow label="Fill it in again" hint="For a quiz, or for a tablet on a counter." checked={!!ending.again} onCheckedChange={(again) => editEnding({ again: again || undefined })} />
          {content.questions.length > 0 && <ParleyInsert content={content} before={content.questions.length} onPick={(id) => editEnding({ title: `${ending.title.trimEnd()} {{${id}}}` })} />}
          {content.endings.length > 1 && <Remove label="Delete this ending" onDelete={onDelete} />}
        </>
      )}
    </div>
  )
}

function Remove({ label, onDelete }: { label: string; onDelete: () => void }) {
  return (
    <ParleyButton kind="outline" className="w-fit text-danger-ink" onClick={onDelete}>
      <TrashIcon />
      {label}
    </ParleyButton>
  )
}

function Settings({ question, content, first, onQuestion }: { question: FormQuestion; content: FormContent; /** No other question stands before it. */ first: boolean; onQuestion: (change: Partial<FormQuestion>, key?: string) => void }) {
  const { kind } = question
  const words = wordsFor(content.language, content.words)
  const known = kind === "contact" ? CONTACT_PARTS : kind === "address" ? ADDRESS_PARTS : []
  const picks = kind === "choice" || kind === "picture"
  const [points, setPoints] = React.useState(() => !!question.options?.some((option) => option.points))
  return (
    <div className="grid gap-3">
      {!isSilent(kind) && <ParleySwitchRow label={kind === "consent" ? "They have to agree" : "Needs an answer"} checked={!!question.required} onCheckedChange={(required) => onQuestion({ required: required || undefined })} />}
      {!first && <ParleySwitchRow label="On the same page" hint="It stands under the question before it." checked={!!question.joined} onCheckedChange={(joined) => onQuestion({ joined: joined || undefined })} />}
      {picks && <ParleySwitchRow label="More than one" checked={!!question.many} onCheckedChange={(many) => onQuestion({ many: many || undefined, most: undefined, least: undefined })} />}
      {picks && question.many && (
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Pick at least" min={1} max={question.options?.length} value={question.least} onValue={(least) => onQuestion({ least }, "least")} />
          <NumberField label="Pick at most" min={2} max={question.options?.length} value={question.most} onValue={(most) => onQuestion({ most }, "most")} />
        </div>
      )}
      {picks && <ParleySwitchRow label={`“${words.other}”`} hint="They can write their own." checked={!!question.other} onCheckedChange={(other) => onQuestion({ other: other || undefined })} />}
      {picks && <ParleySwitchRow label={`“${words.none}”`} hint="It takes the other choices out." checked={!!question.none} onCheckedChange={(none) => onQuestion({ none: none || undefined })} />}
      {hasOptions(kind) && kind !== "grid" && <ParleySwitchRow label="Mix the order" hint="So the first one is not picked more often." checked={!!question.shuffle} onCheckedChange={(shuffle) => onQuestion({ shuffle: shuffle || undefined })} />}
      {(picks || kind === "dropdown") && (
        <>
          <ParleySwitchRow
            label="Points"
            hint="For a quiz, or a result that depends on the answers."
            checked={points}
            onCheckedChange={(on) => {
              setPoints(on)
              if (!on) onQuestion({ options: question.options?.map((option) => ({ ...option, points: undefined })) })
            }}
          />
          {points && (
            <div className="grid gap-1.5 rounded-[12px] bg-fill p-3">
              {question.options?.map((option, n) => (
                <label key={option.id} className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate">{option.label || `Choice ${n + 1}`}</span>
                  <PointsField value={option.points ?? 0} onValue={(points) => onQuestion({ options: question.options!.with(n, { ...option, points }) }, `points-${n}`)} />
                </label>
              ))}
            </div>
          )}
        </>
      )}
      {(kind === "text" || kind === "long") && <NumberField label="Most letters" min={1} value={question.max} onValue={(max) => onQuestion({ max }, "max")} />}
      {kind === "text" && <ParleyField label="Format" maxLength={40} placeholder="AA-9999" hint="A is a letter, 9 is a number, * is either one." value={question.shape ?? ""} onChange={(event) => onQuestion({ shape: event.target.value || undefined }, "shape")} />}
      {(kind === "number" || kind === "slider") && (
        <>
          <div className={cn("grid gap-3", kind === "slider" ? "grid-cols-3" : "grid-cols-2")}>
            <NumberField label="Lowest" value={question.min} onValue={(min) => onQuestion({ min }, "min")} />
            <NumberField label="Highest" value={question.max} onValue={(max) => onQuestion({ max }, "max")} />
            {kind === "slider" && <NumberField label="Step" min={1} value={question.step} onValue={(step) => onQuestion({ step }, "step")} />}
          </div>
          <ParleyField label="Unit" maxLength={12} placeholder="Such as $, km or people" value={question.unit ?? ""} onChange={(event) => onQuestion({ unit: event.target.value || undefined }, "unit")} />
          {question.unit && <ParleySwitchRow label="In front of the number" checked={!!question.unitFirst} onCheckedChange={(unitFirst) => onQuestion({ unitFirst: unitFirst || undefined })} />}
        </>
      )}
      {kind === "date" && (
        <>
          <DayField label="First day" value={question.after} onValue={(after) => onQuestion({ after })} />
          <DayField label="Last day" value={question.before} onValue={(before) => onQuestion({ before })} />
        </>
      )}
      {kind === "payment" && (
        <>
          <PriceField question={question} onQuestion={onQuestion} />
          <p className="text-[13px] leading-snug text-ink-2">The money goes to the payment provider your app is joined to. In a preview nobody pays.</p>
        </>
      )}
      {kind === "booking" && question.times && <Hours times={question.times} onTimes={(times) => onQuestion({ times })} />}
      {(kind === "voice" || kind === "video") && <ParleySelect show label="How long it can be" value={String(question.max ?? 60)} onValueChange={(max) => onQuestion({ max: Number(max) })} options={(kind === "voice" ? [30, 60, 120, 300] : [15, 30, 60, 90]).map((n) => ({ value: String(n), label: n < 60 ? `${n} seconds` : n === 90 ? "A minute and a half" : n === 60 ? "One minute" : `${n / 60} minutes` }))} />}
      {kind === "rating" && <ParleySelect show label="How many stars" value={String(question.max ?? 5)} onValueChange={(max) => onQuestion({ max: Number(max) })} options={[3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: String(n), label: `${n} stars` }))} />}
      {(kind === "scale" || kind === "slider") && (
        <>
          {kind === "scale" && <div className="grid grid-cols-2 gap-3">
            <ParleySelect show label="From" value={String(question.min ?? 0)} onValueChange={(min) => onQuestion({ min: Number(min) })} options={["0", "1"].map((n) => ({ value: n, label: n }))} />
            <ParleySelect show label="To" value={String(question.max ?? 10)} onValueChange={(max) => onQuestion({ max: Number(max) })} options={[3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: String(n), label: String(n) }))} />
          </div>}
          <ParleyField label="Words at the low end" maxLength={40} value={question.low ?? ""} onChange={(event) => onQuestion({ low: event.target.value || undefined }, "low")} />
          <ParleyField label="Words at the high end" maxLength={40} value={question.high ?? ""} onChange={(event) => onQuestion({ high: event.target.value || undefined }, "high")} />
        </>
      )}
      {known.length > 0 && (
        <div role="group" aria-label="What to ask for">
          <p className="pb-1 text-[13px] font-medium text-ink-2">What to ask for</p>
          {known.map((part) => (
            <ParleySwitchRow key={part} label={words[part as "first"]} checked={!!question.parts?.includes(part)} onCheckedChange={(on) => onQuestion({ parts: known.filter((one) => (one === part ? on : question.parts?.includes(one))) })} />
          ))}
        </div>
      )}
      {kind === "file" && <ParleySwitchRow label="More than one file" checked={!!question.many} onCheckedChange={(many) => onQuestion({ many: many || undefined })} />}
      {["text", "long", "email", "phone", "link", "number"].includes(kind) && <ParleyField label="Example in the field" maxLength={60} placeholder={kind === "text" || kind === "long" ? words.typeHere : undefined} value={question.placeholder ?? ""} onChange={(event) => onQuestion({ placeholder: event.target.value || undefined }, "placeholder")} />}
      <ParleyField label="Words on the button" maxLength={30} placeholder={words.next} value={question.button ?? ""} onChange={(event) => onQuestion({ button: event.target.value || undefined }, "button")} />
    </div>
  )
}

/** The first or the last day of a date: none, the day someone answers, or one day of the calendar. */
function DayField({ label, value, onValue }: { label: string; value?: string; onValue: (value?: string) => void }) {
  const way = !value ? "any" : value === "today" ? "today" : "day"
  return (
    <div className="grid grid-cols-2 items-end gap-3">
      <ParleySelect show label={label} value={way} onValueChange={(next) => onValue(next === "any" ? undefined : next === "today" ? "today" : new Date().toLocaleDateString("sv-SE"))} options={[{ value: "any", label: "Any day" }, { value: "today", label: "Today" }, { value: "day", label: "A day" }]} />
      {way === "day" && <ParleyField hideLabel label={`${label}, the date`} type="date" value={value} onChange={(event) => event.target.value && onValue(event.target.value)} />}
    </div>
  )
}

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "PHP"]

function PriceField({ question, onQuestion }: { question: FormQuestion; onQuestion: (change: Partial<FormQuestion>, key?: string) => void }) {
  const currency = question.currency ?? "USD"
  /* What was typed stands there until the field is left. Then it is the price of the form again, also after an undo. */
  const [typed, setTyped] = React.useState<string>()
  const text = typed ?? (question.price ? amountText(question.price, currency) : "")
  const wrong = !readAmount(text, currency)
  return (
    <div className="grid grid-cols-2 items-start gap-3">
      <ParleyField
        label="Price"
        inputMode="decimal"
        value={text}
        error={wrong ? "Write a price." : undefined}
        onChange={(event) => {
          setTyped(event.target.value)
          onQuestion({ price: readAmount(event.target.value, currency) || 0 }, "price")
        }}
        onBlur={() => setTyped(undefined)}
      />
      <ParleySelect show label="Currency" value={currency} onValueChange={(next) => onQuestion({ currency: next, price: readAmount(text, next) || 0 })} options={CURRENCIES.map((value) => ({ value, label: value }))} />
    </div>
  )
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, n) => ({ id: String((n + 1) % 7), label }))

/** When people can book: how long it takes, on which days, and between which hours. */
function Hours({ times, onTimes }: { times: NonNullable<FormQuestion["times"]>; onTimes: (times: NonNullable<FormQuestion["times"]>) => void }) {
  return (
    <div className="grid gap-3">
      <ParleySelect show label="How long one takes" value={String(times.minutes)} onValueChange={(minutes) => onTimes({ ...times, minutes: Number(minutes) })} options={[15, 20, 30, 45, 60, 90, 120].map((n) => ({ value: String(n), label: `${n} minutes` }))} />
      <div className="grid gap-1.5">
        <p className="text-[13.5px] font-medium">On these days</p>
        <ParleyChips label="On these days" value={times.days.map(String)} onValueChange={(days) => onTimes({ ...times, days: days.map(Number).sort() })} chips={WEEK} className="gap-1.5 [&_button]:min-h-9 [&_button]:gap-0 [&_button]:px-2.5 [&_button_svg]:hidden" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ParleyField label="From" type="time" value={times.from} onChange={(event) => event.target.value && onTimes({ ...times, from: event.target.value })} />
        <ParleyField label="To" type="time" value={times.to} onChange={(event) => event.target.value && onTimes({ ...times, to: event.target.value })} />
      </div>
      <ParleySelect show label="On the clock of" value={times.zone} onValueChange={(zone) => onTimes({ ...times, zone })} options={[...new Set([zoneHere(), times.zone, ...Intl.supportedValuesOf("timeZone")])].map((zone) => ({ value: zone, label: zone.replaceAll("_", " ") }))} />
      <p className="text-[13px] leading-snug text-ink-2">A time that is taken is not offered again.</p>
    </div>
  )
}

export { ParleyInspector }

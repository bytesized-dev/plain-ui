"use client"

import * as React from "react"

import { ADDRESS_PARTS, CONTACT_PARTS, dayIn, NONE, OTHER, sayUnit, type FormFile, type FormOption, type FormQuestion, type FormValue } from "@/lib/form-model"
import { put, yesNoKeys, type FormWords } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/icons/check"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { FileUpIcon } from "@/components/icons/file-up"
import { StarIcon } from "@/components/icons/star"
import { XIcon } from "@/components/icons/x"
import { ParleyBooking, type ParleyTimes } from "@/components/parley/blocks/booking"
import { ParleyFormPayment, type ParleyCharge, type ParleyReceipt } from "@/components/parley/blocks/form-payment"
import { ParleyRecorder } from "@/components/parley/blocks/recorder"
import { ParleySignature, type ParleySignatureValue } from "@/components/parley/blocks/signature"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { answerBox as box, answerInput as hiddenInput, answerLine as line } from "@/components/parley/ui/theme"
import { Spinner } from "@/components/ui/spinner"

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const FILE_LIMIT = 10 * 1024 * 1024

type Upload = (file: File) => Promise<FormFile | { error: string }>

type ParleyQuestionProps = {
  question: FormQuestion
  value: FormValue | undefined
  onValueChange: (value: FormValue | undefined) => void
  /** Picked with a press, so the form can go on by itself. */
  onPicked?: (value: FormValue) => void
  words: FormWords
  /** The id of the heading that asks. */
  labelledBy: string
  describedBy?: string
  invalid?: boolean
  /** Sends a file and answers where it is. Without it, only its name and size are kept. */
  onFile?: Upload
  /** True while a file is on its way, or money moves. */
  onUploading?: (uploading: boolean) => void
  /** Charges a payment. Without it, the question says that payments are off. */
  onPay?: ParleyCharge
  /** Asks which times are free. Without it, all of them are. */
  onTimes?: ParleyTimes
  /** Only a try, such as a preview: no card is asked for. */
  trial?: boolean
  /** Mixes the choices of a question that asks for it. The same number gives the same order. */
  seed?: number
}

/* The number goes into every step, so another number gives another order and not the same one turned round. */
function mixed(options: FormOption[], seed: number) {
  const place = (id: string) => {
    let hash = Math.imul(seed + 1, 2654435761)
    for (const letter of id) {
      hash = Math.imul(hash ^ letter.charCodeAt(0), 2246822507)
      hash ^= hash >>> 15
    }
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
    return (hash ^ (hash >>> 16)) >>> 0
  }
  return [...options].sort((a, b) => place(a.id) - place(b.id))
}

/** The choices of a question in the order this person sees them. */
export const optionsOf = (question: FormQuestion, seed = 0) => (question.shuffle ? mixed(question.options ?? [], seed) : (question.options ?? []))

/** Where someone answers one question: a line, choices, stars, a grid and more. Every kind works by keyboard and by thumb. */
function ParleyQuestion(props: ParleyQuestionProps) {
  const { question, value, onValueChange, words, labelledBy, describedBy, invalid } = props
  const shared = { "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid || undefined, "aria-required": question.required || undefined }
  const text = typeof value === "string" || typeof value === "number" ? String(value) : ""
  const example = question.placeholder?.trim()
  const typed = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onValueChange(event.target.value)

  switch (question.kind) {
    case "statement":
      return null
    case "text":
      return <input {...shared} data-answer className={line} value={text} placeholder={example || words.typeHere} onChange={typed} />
    case "email":
      return <input {...shared} data-answer type="email" autoComplete="email" inputMode="email" autoCapitalize="none" className={line} value={text} placeholder={example || "name@example.com"} onChange={typed} />
    case "phone":
      return <input {...shared} data-answer type="tel" autoComplete="tel" className={line} value={text} placeholder={example || "+1 555 010 0100"} onChange={typed} />
    case "link":
      return <input {...shared} data-answer type="url" autoComplete="url" inputMode="url" autoCapitalize="none" className={line} value={text} placeholder={example || "example.com"} onChange={typed} />
    case "number":
      return (
        <div className={cn("flex items-baseline gap-2.5 text-[calc(22px*var(--scale))] text-ink-2", question.unitFirst && "flex-row-reverse")}>
          <input {...shared} data-answer inputMode="decimal" className={cn(line, "tabular-nums")} value={text} placeholder={example || "0"} onChange={typed} />
          {question.unit}
        </div>
      )
    case "date":
      return <input {...shared} data-answer type="date" min={dayIn(question.after)} max={dayIn(question.before)} className={cn(line, "max-w-64 min-h-12")} value={text} onChange={typed} />
    case "long":
      return (
        <>
          <textarea {...shared} data-answer rows={1} className={cn(line, "field-sizing-content max-h-[40dvh] min-h-12 resize-none")} value={text} placeholder={example || words.typeHere} onChange={typed} />
          <p className="mt-2 flex justify-between gap-4 text-[13px] text-ink-2">
            <span className="pointer-coarse:hidden">{words.lines}</span>
            {question.max && <span className="ms-auto tabular-nums">{put(words.left, { n: question.max - Array.from(text).length })}</span>}
          </p>
        </>
      )
    case "yesno":
      return <Choices {...props} options={[{ id: "yes", label: words.yes }, { id: "no", label: words.no }]} letters={yesNoKeys(words)} picked={typeof value === "boolean" ? [value ? "yes" : "no"] : []} onPick={(id) => id === "yes"} />
    case "consent":
      return <Choices {...props} options={[{ id: "yes", label: words.agree }, ...(question.required ? [] : [{ id: "no", label: words.dontAgree }])]} picked={typeof value === "boolean" ? [value ? "yes" : "no"] : []} onPick={(id) => id === "yes"} />
    case "choice":
    case "picture":
      return <Choices {...props} options={optionsOf(question, props.seed)} picked={Array.isArray(value) ? (value as string[]) : []} />
    case "dropdown":
      return <LongList {...props} />
    case "rank":
      return <Order {...props} />
    case "rating":
      return <Stars {...props} />
    case "scale":
      return <Scale {...props} />
    case "grid":
      return <Grid {...props} />
    case "contact":
    case "address":
      return <Parts {...props} />
    case "slider":
      return <Slide {...props} />
    case "tick":
      return (
        <label className={cn(box, "max-w-xl items-start")}>
          <input type="checkbox" data-pick="tick" aria-describedby={[labelledBy, describedBy].filter(Boolean).join(" ") || undefined} aria-invalid={invalid || undefined} aria-required={question.required || undefined} className={hiddenInput} checked={value === true} onChange={(event) => onValueChange(event.target.checked || undefined)} />
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-[min(var(--corner),6px)] border-2 border-line-field bg-page text-brand-ink group-has-checked/pick:border-brand group-has-checked/pick:bg-brand">
            <CheckIcon play="none" className="size-4 opacity-0 group-has-checked/pick:opacity-100" />
          </span>
          <span className="min-w-0 flex-1 break-words">{question.label}</span>
        </label>
      )
    case "signature":
      return <ParleySignature value={value as ParleySignatureValue | undefined} onValueChange={(next) => onValueChange(next as FormValue | undefined)} words={words} labelledBy={labelledBy} describedBy={describedBy} invalid={invalid} required={question.required} />
    case "payment":
      return <ParleyFormPayment question={question} value={value as ParleyReceipt | undefined} onValueChange={(receipt) => onValueChange(receipt)} onPaid={(receipt) => props.onPicked?.(receipt)} onPay={props.onPay} onHold={props.onUploading} trial={props.trial} words={words} labelledBy={labelledBy} describedBy={describedBy} />
    case "booking":
      return <ParleyBooking question={question} value={text || undefined} onValueChange={onValueChange} onPicked={props.onPicked} onTimes={props.onTimes} trial={props.trial} words={words} labelledBy={labelledBy} describedBy={describedBy} invalid={invalid} />
    case "voice":
    case "video":
      return <ParleyRecorder kind={question.kind} max={question.max} value={value as FormFile[] | undefined} onValueChange={onValueChange} onFile={props.onFile} onHold={props.onUploading} words={words} labelledBy={labelledBy} describedBy={describedBy} />
    case "file":
      return <Files {...props} />
  }
}

/* A press goes on by itself. The arrow keys also pick, one after the other, and must not. */
function usePressed() {
  const pressed = React.useRef(false)
  return {
    pressed,
    onPointerDown: () => {
      pressed.current = true
    },
    onKeyDown: () => {
      pressed.current = false
    },
  }
}

function Choices({ question, value, onValueChange, onPicked, words, labelledBy, describedBy, invalid, options, letters, picked, onPick }: ParleyQuestionProps & { options: FormOption[]; letters?: string[]; picked: string[]; /** Turns the id of a choice into the answer. */ onPick?: (id: string) => FormValue }) {
  const name = React.useId()
  const { pressed, ...presses } = usePressed()
  const many = !!question.many && !onPick
  const pictures = question.kind === "picture"
  const other = picked.find((id) => id.startsWith(OTHER))
  const own = React.useRef<HTMLInputElement>(null)

  function pick(id: string, on: boolean) {
    /* "None of these" and any other choice can't both be true. */
    if (many) return onValueChange(!on ? picked.filter((one) => one !== id) : id === NONE ? [NONE] : [...picked.filter((one) => one !== NONE), id])
    const next = onPick ? onPick(id) : [id]
    onValueChange(next)
    if (pressed.current && !id.startsWith(OTHER)) onPicked?.(next)
  }

  return (
    <div {...presses} role={many ? "group" : "radiogroup"} aria-labelledby={labelledBy} aria-describedby={describedBy} aria-invalid={!many && invalid ? true : undefined} aria-required={!many && question.required ? true : undefined} className={cn("grid gap-2", pictures ? "grid-cols-2 gap-3 @xl:grid-cols-3" : "max-w-xl")}>
      {[...options, ...(question.none && !onPick ? [{ id: NONE, label: words.none }] : [])].map((option, n) => {
        const on = picked.includes(option.id)
        return (
          <label key={option.id} className={cn(box, pictures && (option.id === NONE ? "col-span-full" : "flex-col items-stretch gap-0 overflow-hidden p-1.5"))}>
            <input
              type={many ? "checkbox" : "radio"}
              name={name}
              value={option.id}
              data-pick={option.id}
              className={cn(hiddenInput, "z-10")}
              checked={on}
              onChange={(event) => pick(option.id, event.target.checked)}
              /* Pressing the one that is picked already changes nothing, and still means "go on". */
              onClick={() => on && !many && pressed.current && onPicked?.(value!)}
            />
            {pictures && option.id !== NONE && option.picture && <span className={cn("block aspect-[4/3] overflow-hidden rounded-[max(2px,calc(var(--corner)-6px))]", lostBox)}><ParleyArt src={option.picture} /></span>}
            <span className={cn("flex min-w-0 flex-1 items-center gap-3", pictures && option.id !== NONE && "px-1.5 pt-2.5 pb-1.5")}>
              <Letter>{letters?.[n] ?? LETTERS[n]}</Letter>
              <span className="min-w-0 flex-1 break-words">{option.label}</span>
              <CheckIcon aria-hidden play="none" className="size-4 shrink-0 opacity-0 group-has-checked/pick:opacity-100" />
            </span>
          </label>
        )
      })}
      {question.other && !onPick && (
        <div className={cn(box, pictures && "col-span-full")}>
          <input
            type={many ? "checkbox" : "radio"}
            name={name}
            aria-label={words.other}
            data-pick={OTHER}
            className={hiddenInput}
            checked={other !== undefined}
            onChange={(event) => {
              pick(event.target.checked ? OTHER : (other ?? OTHER), event.target.checked)
              if (pressed.current && event.target.checked) requestAnimationFrame(() => own.current?.focus())
            }}
          />
          <Letter>{LETTERS[options.length + (question.none ? 1 : 0)]}</Letter>
          {other === undefined ? (
            <span>{words.other}</span>
          ) : (
            <input
              ref={own}
              aria-label={words.yourOwn}
              aria-invalid={invalid || undefined}
              placeholder={words.yourOwn}
              value={other.slice(OTHER.length)}
              onChange={(event) => onValueChange(many ? picked.map((id) => (id === other ? OTHER + event.target.value : id)) : [OTHER + event.target.value])}
              className="relative z-10 min-w-0 flex-1 border-0 border-b border-brand bg-transparent text-[max(16px,1em)] text-brand outline-none placeholder:text-ink-3 focus:shadow-[0_1px_0_var(--brand)] forced-colors:focus:outline-2"
            />
          )}
        </div>
      )}
    </div>
  )
}

function Letter({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return (
    <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-[min(var(--corner),6px)] border border-line-field bg-page text-[12px] font-semibold text-brand uppercase group-has-checked/pick:border-brand group-has-checked/pick:bg-brand group-has-checked/pick:text-brand-ink pointer-coarse:hidden">
      {children}
    </span>
  )
}

function LongList({ question, value, onValueChange, words, labelledBy, describedBy, invalid, seed }: ParleyQuestionProps) {
  return (
    <div className="relative max-w-xl">
      <select
        data-answer
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-required={question.required || undefined}
        value={Array.isArray(value) ? String(value[0] ?? "") : ""}
        onChange={(event) => onValueChange(event.target.value ? [event.target.value] : undefined)}
        className={cn(line, "cursor-pointer appearance-none pe-9 [&>option]:bg-page [&>option]:text-ink")}
      >
        <option value="">{words.pick}</option>
        {optionsOf(question, seed).map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon aria-hidden play="none" className="pointer-events-none absolute end-1 top-1/2 size-5 -translate-y-1/2 text-brand" />
    </div>
  )
}

/* Tapped in order: the first tap is the first place. It needs no dragging, so it works with a thumb and with the keys. */
function Order({ question, value, onValueChange, labelledBy, describedBy, seed }: ParleyQuestionProps) {
  const picked = Array.isArray(value) ? (value as string[]) : []
  const options = optionsOf(question, seed)
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid max-w-xl gap-2">
      {options.map((option, n) => {
        const place = picked.indexOf(option.id) + 1
        return (
          <button
            key={option.id}
            type="button"
            data-pick={option.id}
            data-letter={LETTERS[n]}
            aria-pressed={place > 0}
            aria-label={place ? `${option.label}, ${place}` : option.label}
            onClick={() => onValueChange(place ? picked.filter((id) => id !== option.id) : [...picked, option.id])}
            className={cn(box, "text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) aria-pressed:border-brand aria-pressed:bg-(--tint)")}
          >
            <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border border-dashed border-line-field text-[13px] font-semibold tabular-nums", place > 0 && "border-solid border-brand bg-brand text-brand-ink")}>
              {place || ""}
            </span>
            <span className="min-w-0 flex-1 break-words">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function Stars({ question, value, onValueChange, onPicked, labelledBy, describedBy, invalid }: ParleyQuestionProps) {
  const name = React.useId()
  const { pressed, ...presses } = usePressed()
  const [over, setOver] = React.useState(0)
  const count = question.max ?? 5
  const shown = over || Number(value ?? 0)
  return (
    <div {...presses} role="radiogroup" aria-labelledby={labelledBy} aria-describedby={describedBy} aria-invalid={invalid || undefined} aria-required={question.required || undefined} onPointerLeave={() => setOver(0)} className="-ms-1.5 flex max-w-full flex-wrap">
      {Array.from({ length: count }, (_, n) => n + 1).map((n) => (
        <label key={n} onPointerEnter={(event) => event.pointerType === "mouse" && setOver(n)} className="relative grid cursor-pointer justify-items-center gap-1 rounded-[10px] p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-(--focus)">
          <input
            type="radio"
            name={name}
            aria-label={`${n} of ${count}`}
            data-pick={n}
            className={hiddenInput}
            checked={value === n}
            onChange={() => {
              onValueChange(n)
              if (pressed.current) onPicked?.(n)
            }}
            onClick={() => value === n && pressed.current && onPicked?.(n)}
          />
          <StarIcon aria-hidden play="none" className={cn("size-9 text-brand transition-[fill]", count > 7 && "size-7", n <= shown ? "fill-brand" : "fill-transparent")} />
          <span aria-hidden className="text-[13px] text-ink-2 tabular-nums">
            {n}
          </span>
        </label>
      ))}
    </div>
  )
}

function Scale({ question, value, onValueChange, onPicked, labelledBy, describedBy, invalid }: ParleyQuestionProps) {
  const name = React.useId()
  const ends = React.useId()
  const { pressed, ...presses } = usePressed()
  const from = question.min ?? 0
  const steps = Array.from({ length: Math.max(2, (question.max ?? 10) - from + 1) }, (_, n) => from + n)
  const wide = steps.length > 7
  return (
    <div className="max-w-2xl">
      <div {...presses} role="radiogroup" aria-labelledby={labelledBy} aria-describedby={[describedBy, question.low || question.high ? ends : ""].filter(Boolean).join(" ") || undefined} aria-invalid={invalid || undefined} aria-required={question.required || undefined} className={cn("grid gap-1.5", wide ? "grid-cols-6 @xl:[grid-template-columns:repeat(var(--steps),minmax(0,1fr))]" : "[grid-template-columns:repeat(var(--steps),minmax(0,1fr))]")} style={{ "--steps": steps.length } as React.CSSProperties}>
        {steps.map((n) => (
          <label key={n} className={cn(box, "justify-center px-1 font-medium tabular-nums has-checked:bg-brand has-checked:text-brand-ink")}>
            <input
              type="radio"
              name={name}
              aria-label={String(n)}
              data-pick={n}
              className={hiddenInput}
              checked={value === n}
              onChange={() => {
                onValueChange(n)
                if (pressed.current) onPicked?.(n)
              }}
              onClick={() => value === n && pressed.current && onPicked?.(n)}
            />
            {n}
          </label>
        ))}
      </div>
      {(question.low || question.high) && (
        <p id={ends} className="mt-2.5 flex justify-between gap-6 text-[14px] text-ink-2">
          <span>{question.low && `${from}: ${question.low}`}</span>
          <span className="text-end">{question.high && `${steps.at(-1)}: ${question.high}`}</span>
        </p>
      )}
    </div>
  )
}

function Slide({ question, value, onValueChange, labelledBy, describedBy, invalid }: ParleyQuestionProps) {
  const ends = React.useId()
  const [min, max, step] = [question.min ?? 0, question.max ?? 100, question.step || 1]
  const known = typeof value === "number"
  /* It stands in the middle until someone moves it. That is no answer yet, so no number is shown. */
  const middle = min + Math.round((max - min) / 2 / step) * step
  const at = known ? Math.min(max, Math.max(min, value)) : middle
  const set = (event: React.SyntheticEvent<HTMLInputElement>) => onValueChange(Number(event.currentTarget.value))
  return (
    <div className="max-w-xl">
      <p aria-hidden className="mb-1 text-[calc(30px*var(--scale))] leading-tight font-medium text-brand tabular-nums">{known ? sayUnit(question, at) : "\u00a0"}</p>
      <input
        type="range"
        data-answer
        aria-labelledby={labelledBy}
        aria-describedby={[describedBy, ends].filter(Boolean).join(" ")}
        aria-valuetext={known ? sayUnit(question, at) : sayUnit(question, middle)}
        aria-invalid={invalid || undefined}
        min={min}
        max={max}
        step={step}
        value={at}
        onChange={set}
        /* A press on the place where it stands already is an answer too. */
        onPointerUp={set}
        style={{ "--at": known ? `${((at - min) / (max - min || 1)) * 100}%` : "0%" } as React.CSSProperties}
        className="h-12 w-full cursor-pointer appearance-none rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) [&::-moz-range-progress]:h-2 [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-brand [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-page [&::-moz-range-thumb]:bg-brand [&::-moz-range-thumb]:shadow-[0_0_0_1px_var(--brand)] [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-(--tint) [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--brand)_var(--at),var(--tint)_var(--at))] rtl:[&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_left,var(--brand)_var(--at),var(--tint)_var(--at))] [&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-page [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_var(--brand)]"
      />
      <p id={ends} className="flex justify-between gap-6 text-[14px] text-ink-2">
        <span>{sayUnit(question, min)}{question.low && `: ${question.low}`}</span>
        <span className="text-end">{sayUnit(question, max)}{question.high && `: ${question.high}`}</span>
      </p>
    </div>
  )
}

function Grid({ question, value, onValueChange, labelledBy, describedBy, invalid }: ParleyQuestionProps) {
  const name = React.useId()
  const given = typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {}
  const options = question.options ?? []
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} style={{ "--columns": options.length } as React.CSSProperties} className="max-w-3xl">
      <div aria-hidden className="hidden grid-cols-[minmax(0,1.6fr)_repeat(var(--columns),minmax(0,1fr))] gap-2 pb-2 text-center text-[14px] leading-tight text-ink-2 @2xl:grid">
        <span />
        {options.map((option) => (
          <span key={option.id} className="self-end break-words">
            {option.label}
          </span>
        ))}
      </div>
      <div className="grid gap-5 @2xl:gap-0">
        {question.rows?.map((row) => (
          <div key={row.id} role="radiogroup" aria-labelledby={`${name}-${row.id}`} aria-invalid={(invalid && !given[row.id]) || undefined} className="grid gap-2 @2xl:grid-cols-[minmax(0,1.6fr)_repeat(var(--columns),minmax(0,1fr))] @2xl:items-center @2xl:border-t @2xl:border-line @2xl:py-1.5">
            <span id={`${name}-${row.id}`} className={cn("text-[calc(16px*var(--scale))] leading-snug break-words", invalid && !given[row.id] && "text-(--danger-ink)")}>
              {row.label}
            </span>
            {options.map((option) => (
              <label key={option.id} className={cn(box, "@2xl:justify-center @2xl:border-transparent @2xl:bg-transparent @2xl:px-0 @2xl:shadow-none!")}>
                <input type="radio" name={`${name}-${row.id}`} aria-label={option.label} className={hiddenInput} checked={given[row.id] === option.id} onChange={() => onValueChange({ ...given, [row.id]: option.id })} />
                <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-line-field bg-page group-has-checked/pick:border-brand">
                  <span className="size-2.5 scale-0 rounded-full bg-brand transition-transform group-has-checked/pick:scale-100" />
                </span>
                <span className="min-w-0 break-words @2xl:hidden">{option.label}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

const FILL: Record<string, { autoComplete: string; type?: string }> = {
  first: { autoComplete: "given-name" }, last: { autoComplete: "family-name" }, email: { autoComplete: "email", type: "email" }, phone: { autoComplete: "tel", type: "tel" }, company: { autoComplete: "organization" },
  street: { autoComplete: "street-address" }, city: { autoComplete: "address-level2" }, region: { autoComplete: "address-level1" }, postcode: { autoComplete: "postal-code" }, country: { autoComplete: "country-name" },
}

function Parts({ question, value, onValueChange, words, labelledBy, describedBy, invalid }: ParleyQuestionProps) {
  const given = typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {}
  const known = question.kind === "contact" ? CONTACT_PARTS : ADDRESS_PARTS
  const parts = known.filter((part) => question.parts?.includes(part))
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid max-w-xl gap-x-6 gap-y-5 @lg:grid-cols-2">
      {parts.map((part, n) => (
        <label key={part} className={cn("block", (part === "street" || part === "email" || (parts.length % 2 === 1 && n === parts.length - 1)) && "@lg:col-span-2")}>
          <span className="text-[14px] font-medium text-ink-2">{words[part as "first"]}</span>
          <input data-answer {...FILL[part]} autoCapitalize={part === "email" ? "none" : undefined} aria-invalid={(invalid && (part === "email" ? !given.email || !/^\S+@\S+\.\S\S+$/.test(given.email.trim()) : question.required && !given[part]?.trim() && part !== "company" && part !== "region")) || undefined} value={given[part] ?? ""} onChange={(event) => onValueChange({ ...given, [part]: event.target.value })} className={line} />
        </label>
      ))}
    </div>
  )
}

function Files({ question, value, onValueChange, words, labelledBy, describedBy, invalid, onFile, onUploading }: ParleyQuestionProps) {
  const given = Array.isArray(value) ? (value as FormFile[]) : []
  const [problem, setProblem] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const [over, setOver] = React.useState(false)
  const latest = React.useRef(given)
  React.useEffect(() => {
    latest.current = given
  })

  async function add(list: FileList | null) {
    const file = list?.[0]
    if (!file || sending) return
    if (file.size > FILE_LIMIT) return setProblem(words.tooBig)
    setProblem("")
    setSending(true)
    onUploading?.(true)
    const sent = onFile ? await onFile(file).catch(() => ({ error: words.notSent })) : { name: file.name, size: file.size }
    setSending(false)
    onUploading?.(false)
    if ("error" in sent) return setProblem(sent.error)
    onValueChange(question.many ? [...latest.current, sent] : [sent])
  }

  return (
    <div className="grid max-w-xl gap-2">
      <label
        onDragOver={(event) => (event.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          void add(event.dataTransfer.files)
        }}
        className={cn(box, "min-h-32 flex-col justify-center gap-2 border-dashed text-center", over && "bg-(--tint)")}
      >
        <input type="file" aria-labelledby={labelledBy} aria-describedby={describedBy} aria-invalid={invalid || undefined} className={cn(hiddenInput, "[&::file-selector-button]:cursor-pointer")} onChange={(event) => (void add(event.target.files), (event.target.value = ""))} />
        {sending ? <Spinner className="size-6" label={words.sending} /> : <FileUpIcon aria-hidden play="none" className="size-6" />}
        <span className="text-ink-2">
          <span className="font-semibold text-brand underline underline-offset-4">{words.file}</span> <span className="pointer-coarse:hidden">{words.drop}</span>
        </span>
      </label>
      {given.map((file, n) => (
        <p key={`${file.name}-${n}`} className="flex items-center gap-3 rounded-(--corner) bg-(--tint) py-1 ps-3 pe-1 text-ink">
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <button type="button" aria-label={put(words.remove, { name: file.name })} onClick={() => onValueChange(given.length > 1 ? given.filter((_, at) => at !== n) : undefined)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-[min(var(--corner),12px)] hover:bg-hover focus-visible:outline-2 focus-visible:outline-(--focus)">
            <XIcon play="none" className="size-4" />
          </button>
        </p>
      ))}
      <p role="alert" className="text-[14px] text-(--danger-ink) empty:hidden">
        {problem}
      </p>
    </div>
  )
}

export { ParleyQuestion, type ParleyQuestionProps, type Upload as ParleyUpload }

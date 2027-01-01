"use client"

import * as React from "react"

import { fillIn, isEmpty, isRight, isSilent, OTHER, pagesOf, problemWith, readNumber, wayThrough, type FormContent, type FormQuestion, type FormValue, type FormValues, type FormVariables } from "@/lib/form-model"
import { put, sayProblem, wordsFor, yesNoKeys } from "@/lib/form-words"
import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { ParleyLanguagePicker } from "@/components/parley/blocks/language-picker"
import { ParleyQuestion, optionsOf, type ParleyQuestionProps, type ParleyUpload } from "@/components/parley/blocks/question"
import { ParleyQuizMark, ParleyReview } from "@/components/parley/blocks/quiz-marks"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { themeStyle } from "@/components/parley/ui/theme"
import { Spinner } from "@/components/ui/spinner"

export type ParleyFinished = { values: FormValues; score: number; endingId: string; variables: FormVariables; tags: string[] }
export type ParleyPlace = { at: "welcome" } | { at: "question"; id: string } | { at: "ending"; id: string }

const button =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-(--corner) bg-(--button) px-6 text-[17px] font-semibold text-(--button-ink) transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) aria-disabled:opacity-70"
const before = "-ms-2 inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-(--corner) px-2 text-[15px] font-medium text-ink transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus) disabled:cursor-default disabled:text-ink-3 disabled:opacity-60"

const isTyping = (element: EventTarget | null) => element instanceof HTMLElement && element.matches("input:not([type=radio],[type=checkbox],[type=file]), textarea, select")
/** The answers with every number read, so a rule sees 12 and not "12". */
const readNumbers = ({ questions }: FormContent, values: FormValues): FormValues => {
  const read = { ...values }
  for (const { id, kind } of questions) if (kind === "number" && id in read) read[id] = numberIn(read[id])!
  return read
}
/* What was paid stays paid, also for someone who starts over. */
const paidIn = ({ questions }: FormContent, values: FormValues): FormValues => Object.fromEntries(questions.filter((one) => one.kind === "payment" && values[one.id]).map((one) => [one.id, values[one.id]]))

/** The number someone typed, or the text as it is when it is not one. */
function numberIn(value: FormValue | undefined) {
  return typeof value === "string" ? (readNumber(value) ?? value) : value
}

/*
 * A form as the person who answers sees it: one question at a time. It fills
 * the element it is in. Enter goes on, a letter picks a choice, and on a phone
 * the buttons stay under the thumb.
 */
function ParleyPlayer({
  content,
  hidden,
  defaultValues,
  defaultPlace,
  focus = false,
  resumed = false,
  brand,
  languages,
  onLanguage,
  onStart,
  onStep,
  onFile,
  onPay,
  onTimes,
  trial,
  onFinish,
  onRestart,
  className,
}: Pick<ParleyQuestionProps, "onPay" | "onTimes" | "trial"> & {
  content: FormContent
  /** Values that came with the link. */
  hidden?: Record<string, string>
  /** Answers from last time, and where they stopped. */
  defaultValues?: FormValues
  defaultPlace?: ParleyPlace
  /** Takes the focus when it opens. For a page that is only the form. "later": only from the second question on, for a form inside another page. */
  focus?: boolean | "later"
  /** They came back to answers from last time. Says so, and offers to start over. */
  resumed?: boolean
  /** In the corner, such as "Made with" and your mark. */
  brand?: React.ReactNode
  /** The languages of the form, to pick one at the top. Give it `content` in the one that is picked: `inLanguage` makes it. The answers stay. */
  languages?: string[]
  onLanguage?: (language: string) => void
  onStart?: () => void
  /** After each answer, to keep what is there so far. `at` is the question that comes now. */
  onStep?: (values: FormValues, at: string) => void
  onFile?: ParleyUpload
  /** The last answer is in. It stays on the question, and says so, when this fails. */
  onFinish?: (answer: ParleyFinished) => SaveAnswer
  /** Someone starts over, or fills it in once more. */
  onRestart?: () => void
  className?: string
}) {
  const { questions, endings, theme } = content
  const words = wordsFor(content.language, content.words)
  const first: ParleyPlace = content.welcome ? { at: "welcome" } : questions[0] ? { at: "question", id: questions[0].id } : { at: "ending", id: endings[0].id }
  const [kept, setPlace] = React.useState<ParleyPlace>(defaultPlace ?? first)
  /* In a preview the part that is open can be deleted, and then it starts at the first one again. */
  const gone = kept.at === "welcome" ? !content.welcome : !(kept.at === "question" ? questions : endings).some((one) => one.id === kept.id)
  const place = gone ? first : kept
  const [values, setValues] = React.useState<FormValues>(defaultValues ?? {})
  /* In a quiz that says it right away: what was marked. It can't be changed any more. */
  const tells = content.quiz?.by === "right" && !!content.quiz.tell
  const isMarked = (one: FormQuestion) => isRight(one, "") !== undefined
  const [marked, setMarked] = React.useState<string[]>(() => (tells ? questions.filter((one) => defaultValues && one.id in defaultValues && isMarked(one)).map((one) => one.id) : []))
  /* What is wrong, by question. `form` is the whole of it: it was not sent. */
  const [problems, setProblems] = React.useState<Record<string, string>>({})
  const [sending, setSending] = React.useState(false)
  /* The questions that are busy with a file or with money. Nobody leaves until they are done. */
  const [uploading, setUploading] = React.useState(false)
  const held = React.useRef(new Set<string>())
  const [forward, setForward] = React.useState(true)
  const [told, setTold] = React.useState(resumed)
  const [seed, setSeed] = React.useState(1)
  const root = React.useRef<HTMLDivElement>(null)
  const form = React.useRef<HTMLFormElement>(null)
  const moved = React.useRef(focus === true)
  const started = React.useRef(!!defaultPlace && defaultPlace.at === "question")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const id = React.useId()

  React.useEffect(() => {
    /* Two people see the choices of a mixed list in another order. Set after the first paint, which the server drew too. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSeed(Math.floor(Math.random() * 1e6))
    return () => clearTimeout(timer.current)
  }, [])

  const key = place.at === "welcome" ? "welcome" : place.id
  /* The words are read out first, and a field that takes text gets the focus at once. Before the paint, so no key is lost. */
  React.useLayoutEffect(() => {
    if (!moved.current) return
    /* With more questions on a page, only the first one counts. Its words get the focus when it has no field. */
    const part = root.current?.querySelector("[data-question]") ?? root.current
    const target = part?.querySelector<HTMLElement>("[data-answer], [data-go]") ?? part?.querySelector<HTMLElement>("h1, h2")
    /* A question that was marked can't be answered again, so its words get the focus. */
    ;(target?.closest("[inert]") ? part?.querySelector<HTMLElement>("h1, h2") : target)?.focus({ preventScroll: true })
    root.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0 })
  }, [key])

  /* Whether it was right is read out, and Enter there goes on. */
  const telling = React.useRef("")
  React.useLayoutEffect(() => {
    if (!telling.current) return
    const mark = root.current?.querySelector<HTMLElement>(`[data-question="${CSS.escape(telling.current)}"] [data-mark]`)
    telling.current = ""
    mark?.focus({ preventScroll: true })
    mark?.scrollIntoView({ block: "nearest" })
  }, [marked])

  const question = place.at === "question" ? questions.find((one) => one.id === place.id) : undefined
  const ending = place.at === "ending" ? (endings.find((one) => one.id === place.id) ?? endings[0]) : undefined
  const read = readNumbers(content, values)
  const way = wayThrough(content, read, hidden)
  const pages = pagesOf(content, way.ids)
  const at = question ? pages.findIndex((one) => one.includes(question.id)) : -1
  const page = (pages[at] ?? (question ? [question.id] : [])).flatMap((one) => questions.find((other) => other.id === one) ?? [])
  const index = question ? way.ids.indexOf(page[0].id) : -1
  const isLast = at === pages.length - 1
  /* On a page with more than one question a letter would not know which one it is for. */
  const alone = page.length === 1
  const done = place.at === "ending" ? 100 : place.at === "welcome" ? 0 : Math.round((Math.max(index, 0) / way.ids.length) * 100)
  /* In front of a question, a number that adds up is what it is by then. */
  const say = (text: string, before?: string) => (text.includes("{{") ? fillIn(text, content, read, hidden, before ? wayThrough(content, read, hidden, before) : way) : text)
  /* Everything to mark on this page was marked, so the next press goes on. */
  const isTold = page.some((one) => marked.includes(one.id))

  function show(next: ParleyPlace, ahead: boolean) {
    clearTimeout(timer.current)
    moved.current = true
    setForward(ahead)
    setProblems({})
    setPlace(next)
  }

  function start() {
    if (!started.current) onStart?.()
    started.current = true
    if (questions[0]) show({ at: "question", id: questions[0].id }, true)
  }

  async function goOn(given = values) {
    clearTimeout(timer.current)
    if (!question || sending || held.current.size) return
    const typed = readNumbers(content, given)
    const now = pagesOf(content, wayThrough(content, typed, hidden).ids).find((one) => one.includes(page[0].id)) ?? [page[0].id]
    const wrong = now.flatMap((id) => {
      const asked = questions.find((one) => one.id === id)!
      const found = problemWith(asked, typed[id])
      return found ? [[id, sayProblem(found, words, asked.kind === "rank")]] : []
    })
    if (wrong.length) {
      setProblems(Object.fromEntries(wrong))
      const part = root.current?.querySelector(`[data-question="${CSS.escape(wrong[0][0])}"]`)
      const field = part?.querySelector<HTMLElement>("[aria-invalid=true][data-answer], [data-answer], [data-pick]:checked, [data-pick], input, button")
      if (field && !(alone ? form.current : part)?.contains(document.activeElement)) field.focus()
      return
    }
    const kept = Object.fromEntries(Object.entries(typed).filter(([, one]) => !isEmpty(one))) as FormValues
    setValues(kept)
    if (!started.current) {
      started.current = true
      onStart?.()
    }
    const { ids, ending: reached, score, variables, tags } = wayThrough(content, kept, hidden)
    const toMark = tells ? now.filter((id) => !marked.includes(id) && isMarked(questions.find((one) => one.id === id)!)) : []
    if (toMark.length) {
      setProblems({})
      setMarked([...marked, ...toMark])
      onStep?.(kept, page[0].id)
      telling.current = toMark[0]
      return
    }
    const all = pagesOf(content, ids)
    const next = all[all.findIndex((one) => one.includes(page[0].id)) + 1]?.[0]
    if (next) {
      onStep?.(kept, next)
      return show({ at: "question", id: next }, true)
    }
    /* Only what they met on the way counts. An answer from a way they left does not. */
    const met = Object.fromEntries(Object.entries(kept).filter(([one]) => ids.includes(one)))
    setSending(true)
    const sent = await attempt(() => onFinish?.({ values: met, score, endingId: reached.id, variables, tags }), words.notSent)
    setSending(false)
    if (!sent.ok) return setProblems({ form: sent.message })
    setTold(false)
    show({ at: "ending", id: reached.id }, true)
  }

  function goBack() {
    if (sending || uploading) return
    if (at > 0) show({ at: "question", id: pages[at - 1][0] }, false)
    else if (content.welcome) show({ at: "welcome" }, false)
  }

  function startOver() {
    if (sending || held.current.size) return
    const paid = place.at === "ending" ? {} : paidIn(content, values)
    started.current = false
    setValues(paid)
    setMarked([])
    setTold(false)
    onRestart?.()
    /* What was paid is kept at once here too. */
    if (Object.keys(paid).length) onStep?.(paid, questions[0].id)
    show(first, false)
  }

  function change(id: string, value: FormValue | undefined) {
    clearTimeout(timer.current)
    setProblems({})
    setValues((now) => ({ ...now, [id]: value as FormValue }))
    /* Money is kept at once: a page that is closed now must not ask for it again. */
    if (value && questions.some((one) => one.id === id && one.kind === "payment")) onStep?.({ ...values, [id]: value }, page[0].id)
  }

  /* A pick never sends the form: a rule may end it here, and then it waits for the button. */
  const endsWith = (id: string, value: FormValue) => wayThrough(content, { ...values, [id]: value }, hidden).ids.at(-1) === id

  /* A short wait shows what was picked before the next question comes. */
  function picked(asked: FormQuestion, value: FormValue) {
    if (!alone || asked.many || marked.includes(asked.id) || endsWith(asked.id, value)) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => goOn({ ...values, [asked.id]: value }), 380)
  }
  const hold = React.useCallback((id: string, on: boolean) => {
    held.current[on ? "add" : "delete"](id)
    setUploading(held.current.size > 0)
  }, [])

  function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
    const target = event.target as HTMLElement
    if (event.key === "Enter" && question) {
      if (target.matches("textarea")) {
        /* On a phone, Enter makes a new line. There is no other key for it. */
        if (event.shiftKey || window.matchMedia("(pointer: coarse)").matches) return
      } else if (target.closest("button, a, input[type=file]") || (target.matches("select") && !(target as HTMLSelectElement).value)) return
      event.preventDefault()
      return void goOn()
    }
    if (event.key === "Enter" && place.at === "welcome" && !target.closest("button, a")) return start()
    if (!question || !alone || isTold || isTyping(target) || event.key.length !== 1) return
    const all = [...(form.current?.querySelectorAll<HTMLElement>("[data-pick]") ?? [])]
    const typed = event.key.toLowerCase()
    const before = values[question.id]
    /* A 1 and then a 0 is a 10. */
    const ten = question.kind === "scale" && before === 1 && typed === "0" ? all.findIndex((one) => one.dataset.pick === "10") : -1
    let at = -1
    if (ten >= 0) at = ten
    else if (question.kind === "rating" || question.kind === "scale") at = all.findIndex((one) => one.dataset.pick === typed || (typed === "0" && one.dataset.pick === "10" && !all.some((other) => other.dataset.pick === "0")))
    else if (question.kind === "yesno") at = yesNoKeys(words).indexOf(typed.toUpperCase())
    else if (/^[a-z]$/.test(typed)) at = typed.charCodeAt(0) - 97
    const field = all[at]
    if (!field) return
    event.preventDefault()
    /* Things to put in order are buttons, and Enter on one takes it out again. So Enter stays free to go on. */
    if (question.kind !== "rank") field.focus()
    field.click()
    const pick = field.dataset.pick!
    if (pick === OTHER || question.many || question.kind === "rank" || question.kind === "tick") return
    const value = question.kind === "yesno" || question.kind === "consent" ? pick === "yes" : question.kind === "rating" || question.kind === "scale" ? Number(pick) : [pick]
    /* On a scale up to 10 a 1 may be the start of a 10, so it waits for Enter. */
    if (question.kind === "scale" && pick === "1" && before !== 1 && (question.max ?? 10) >= 10) return
    picked(question, value)
  }

  /* On a page that is only the form, keys work too when nothing has the focus, such as after a click beside the question. */
  const latest = React.useRef(onKeyDown)
  React.useLayoutEffect(() => {
    latest.current = onKeyDown
  })
  React.useLayoutEffect(() => {
    if (!focus) return
    const heard = (event: KeyboardEvent) => event.target === document.body && latest.current(event)
    window.addEventListener("keydown", heard)
    return () => window.removeEventListener("keydown", heard)
  }, [focus])

  const skips = alone && !isTold && question && !question.required && !isSilent(question.kind) && isEmpty(values[question.id])
  const go = page.at(-1)?.button?.trim() || (isLast && (isTold || !tells || !page.some(isMarked)) ? words.send : skips ? words.skip : words.next)
  const canGoBack = place.at === "question" && (at > 0 || !!content.welcome)
  const center = theme.align === "center"
  const usesLetters = alone && !isTold && question && ["choice", "picture", "yesno", "consent"].includes(question.kind) && (question.kind !== "choice" || optionsOf(question).length <= 26)
  const enters = cn("animate-in fade-in-0 duration-300 ease-plain motion-reduce:animate-none", forward ? "slide-in-from-bottom-6" : "slide-in-from-top-6")

  return (

    <div ref={root} role="region" aria-label={questions.length ? say(content.welcome?.title || questions[0].title, questions[0].id) : undefined} lang={content.language} tabIndex={-1} onKeyDown={(event) => onKeyDown(event.nativeEvent)} style={themeStyle(theme)} className={cn("@container relative flex h-full min-h-0 flex-col overflow-hidden outline-none", className)}>
      {content.progress && (
        <div role="progressbar" aria-label={put(words.progress, { n: done })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={done} className="h-1 shrink-0 bg-(--tint)">
          <div style={{ width: `${done}%` }} className="h-full bg-brand transition-[width] duration-500 ease-plain motion-reduce:transition-none" />
        </div>
      )}
      {(place.at === "question" || theme.logo || (languages && onLanguage && languages.length > 1)) && (
        <div className="flex min-h-17 shrink-0 items-center justify-between gap-3 px-5 py-3 @2xl:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {canGoBack && (
              <button type="button" disabled={uploading} onClick={goBack} className={before}>
                <ArrowLeftIcon aria-hidden play="none" className="size-4 rtl:-scale-x-100" />
                {words.back}
              </button>
            )}
            {theme.logo && <ParleyLogo logo={theme.logo} className="max-w-36 @2xl:max-w-44" />}
          </div>
          {languages && onLanguage && languages.length > 1 && (
            <div onKeyDown={(event) => event.stopPropagation()} className="shrink-0 -me-2">
              <ParleyLanguagePicker
                languages={languages}
                value={content.language}
                label={words.language}
                onChange={(language) => {
                  /* What is wrong was said in the other language. */
                  setProblems({})
                  onLanguage(language)
                }}
              />
            </div>
          )}
        </div>
      )}
      {told && place.at === "question" && (
        <p role="status" className="flex shrink-0 flex-wrap items-center justify-center gap-x-3 bg-(--tint) px-4 py-1 text-center text-[14px]">
          {words.resumed}
          <button type="button" onClick={startOver} aria-disabled={sending || uploading || undefined} className="min-h-10 cursor-pointer font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-(--focus) aria-disabled:cursor-default aria-disabled:opacity-60">
            {words.over}
          </button>
        </p>
      )}
      <div className={cn("grid min-h-0 flex-1", theme.picture && "grid-rows-[88px_minmax(0,1fr)] @4xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] @4xl:grid-rows-1 has-[>div>[data-lost]]:grid-cols-1 has-[>div>[data-lost]]:grid-rows-1")}>
        {theme.picture && (
          <div className={cn("overflow-hidden @4xl:order-2 @4xl:m-4 @4xl:rounded-[max(var(--corner),12px)]", lostBox)}>
            <ParleyArt src={theme.picture} />
          </div>
        )}
        <div data-scroll className="min-h-0 overflow-y-auto overscroll-contain">
          <div key={key} className={cn("mx-auto flex min-h-full w-full max-w-[760px] flex-col px-5 py-8 @2xl:justify-center @2xl:px-12 @2xl:py-14", center && "text-center [&_[role=group]]:mx-auto [&_[role=radiogroup]]:mx-auto", place.at !== "question" && "justify-center", enters)}>
            {place.at === "welcome" && content.welcome && (
              <>
                <h1 tabIndex={-1} className="text-[calc(34px*var(--scale))] leading-[1.15] font-medium tracking-[-0.015em] text-balance break-words outline-none @2xl:text-[calc(44px*var(--scale))]">
                  {say(content.welcome.title, questions[0]?.id)}
                </h1>
                {content.welcome.text && <p className="mt-4 text-[calc(18px*var(--scale))] leading-relaxed text-pretty whitespace-pre-line text-ink-2">{say(content.welcome.text, questions[0]?.id)}</p>}
                <div className={cn("mt-8 flex items-center gap-4", center && "justify-center")}>
                  <button type="button" data-go onClick={start} className={button}>
                    {content.welcome.button || words.start}
                    <ArrowRightIcon aria-hidden play="none" className="size-5 rtl:-scale-x-100" />
                  </button>
                </div>
              </>
            )}
            {question && (
              <form
                ref={form}
                id={`${id}-form`}
                noValidate
                onSubmit={(event) => {
                  event.preventDefault()
                  void goOn()
                }}
              >
                <div className={cn(!alone && "grid gap-10")}>
                  {page.map((one, n) => (
                    <Asked
                      key={one.id}
                      question={one}
                      id={`${id}-${one.id}`}
                      number={content.numbers ? index + n + 1 : undefined}
                      small={!alone}
                      title={say(one.title, one.id)}
                      text={one.text && say(one.text, one.id)}
                      problem={problems[one.id]}
                      mark={marked.includes(one.id) && <ParleyQuizMark question={one} value={read[one.id]} words={words} />}
                      value={values[one.id]}
                      onValueChange={(value) => change(one.id, value)}
                      onPicked={(value) => picked(one, value)}
                      onHold={hold}
                      {...{ words, onFile, onPay, onTimes, trial, seed }}
                    />
                  ))}
                </div>
                <Problem>{problems.form}</Problem>
                <div className={cn("mt-7 hidden items-center gap-4 @2xl:flex", center && "justify-center")}>
                  <button type="submit" aria-disabled={sending || uploading || undefined} className={button}>
                    {sending && <Spinner className="size-4" />}
                    {go}
                  </button>
                  {usesLetters && <span aria-hidden className="text-[14px] text-ink-2 pointer-coarse:hidden">{words.keys}</span>}
                </div>
              </form>
            )}
            {ending && (
              <>
                <h2 tabIndex={-1} className="text-[calc(30px*var(--scale))] leading-[1.18] font-medium tracking-[-0.015em] text-balance break-words outline-none @2xl:text-[calc(38px*var(--scale))]">
                  {say(ending.title)}
                </h2>
                {ending.text && <p className="mt-4 text-[calc(18px*var(--scale))] leading-relaxed text-pretty whitespace-pre-line text-ink-2">{say(ending.text)}</p>}
                {content.quiz?.by === "right" && content.quiz.review && <ParleyReview content={content} ids={way.ids} values={read} say={say} words={words} />}
                {(ending.button?.label || ending.again) && (
                  <div className={cn("mt-8 flex flex-wrap items-center gap-3", center && "justify-center")}>
                    {ending.button?.label && (
                      <a href={safeLink(ending.button.href)} className={button}>
                        {ending.button.label}
                      </a>
                    )}
                    {ending.again && (
                      <button type="button" onClick={startOver} className="min-h-12 cursor-pointer rounded-(--corner) px-4 font-semibold text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-(--focus)">
                        {words.again}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {place.at === "question" ? (
        <div className="flex shrink-0 items-center gap-2 border-t border-line px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] @2xl:border-0 @2xl:px-5 @2xl:pt-0 @2xl:pb-5">
          <button type="submit" form={`${id}-form`} aria-disabled={sending || uploading || undefined} className={cn(button, "flex-1 @2xl:hidden")}>
            {sending && <Spinner className="size-4" />}
            {go}
          </button>
          {brand && <div className="hidden text-[13px] text-ink-2 @2xl:block">{brand}</div>}
        </div>
      ) : (
        brand && <div className="shrink-0 px-5 pb-[max(20px,env(safe-area-inset-bottom))] text-center text-[13px] text-ink-2 @2xl:text-start">{brand}</div>
      )}
    </div>
  )
}

/** One question with its words, its answer and what is wrong with it. */
function Asked({ id, question, number, small, title, text, problem, mark, words, onHold, ...props }: Omit<ParleyQuestionProps, "labelledBy" | "describedBy" | "invalid" | "onUploading"> & { id: string; number?: number; /** One of a few on the same page. */ small: boolean; title: string; text?: string; problem?: string; /** Whether it was right, once that is said. The answer stays as it is then. */ mark?: React.ReactNode; onHold: (id: string, on: boolean) => void }) {
  const { kind, many, least, most } = question
  const picks = many && (kind === "choice" || kind === "picture")
  const hint = kind === "rank" ? words.order : picks ? [least && put(words.atLeast, { n: least }), most && put(words.upTo, { n: most })].filter(Boolean).join(". ") || words.many : ""
  const hold = React.useCallback((on: boolean) => onHold(question.id, on), [onHold, question.id])
  return (
    <div data-question={question.id}>
      <h2 id={`${id}-title`} tabIndex={-1} className={cn("leading-[1.28] font-medium tracking-[-0.01em] text-pretty break-words outline-none", small ? "text-[calc(20px*var(--scale))] @2xl:text-[calc(22px*var(--scale))]" : "text-[calc(23px*var(--scale))] @2xl:text-[calc(28px*var(--scale))]")}>
        {number !== undefined && <span className="me-2.5 text-[0.72em] font-semibold text-brand tabular-nums">{number}</span>}
        {title}
      </h2>
      {text && <p className={cn("mt-2.5 leading-relaxed text-pretty whitespace-pre-line text-ink-2", small ? "text-[calc(16px*var(--scale))]" : "text-[calc(17px*var(--scale))]")}>{text}</p>}
      <p id={`${id}-hint`} className="mt-2.5 text-[14px] text-ink-2 empty:hidden">
        {[hint, !mark && !question.required && !isSilent(kind) && words.optional].filter(Boolean).join(". ")}
      </p>
      {!isSilent(kind) && (
        <div inert={!!mark} className={cn("text-start", small ? "mt-4" : "mt-7")}>
          <ParleyQuestion question={question} words={words} labelledBy={`${id}-title`} describedBy={`${id}-hint ${id}-problem`} invalid={!!problem} onUploading={hold} {...props} />
        </div>
      )}
      {mark}
      <Problem id={`${id}-problem`}>{problem}</Problem>
    </div>
  )
}

function Problem({ id, children }: { id?: string; children?: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-4 w-fit rounded-[min(var(--corner),10px)] bg-[color-mix(in_srgb,var(--danger-ink)_12%,var(--page))] px-3 py-2 text-start text-[15px] text-(--danger-ink) empty:hidden">
      {children}
    </p>
  )
}

/** Only addresses that open a page. A form can't run code in the browser of the person who answers. */
function safeLink(href: string) {
  const full = /^[a-z][a-z\d+.-]*:/i.test(href) ? href : href.startsWith("/") ? href : `https://${href}`
  return /^(https?:|mailto:|tel:|\/(?!\/))/i.test(full) ? full : undefined
}

export { ParleyPlayer }

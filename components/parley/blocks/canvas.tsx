"use client"

import * as React from "react"

import { hasOptions, idsIn, isSilent, makeId, nameIn, type FormContent, type FormEnding, type FormOption, type FormQuestion } from "@/lib/form-model"
import { wordsFor } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { PlusIcon } from "@/components/icons/plus"
import { XIcon } from "@/components/icons/x"
import { ParleyQuestion } from "@/components/parley/blocks/question"
import { ParleyPictures, type ParleyUpload } from "@/components/parley/blocks/pictures"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyGrow } from "@/components/parley/ui/grow"
import { themeStyle } from "@/components/parley/ui/theme"
import { Popover, PopoverTrigger } from "@/components/ui/popover"

const button = "inline-flex min-h-12 min-w-20 items-center justify-center rounded-(--corner) bg-(--button) px-6 text-[17px] font-semibold text-(--button-ink)"

/**
 * One part of a form, written where it stands: the title, the text and the
 * choices are typed on the page people will see. Give it the id of a question or
 * an ending, or "welcome". `onEdit` gets the changed form, and a key that is the
 * same while one text is typed.
 */
function ParleyCanvas({ content, selected, onEdit, onUpload, className }: { /** Keeps a picture, and answers its address. */ onUpload?: ParleyUpload; content: FormContent; selected: string; onEdit: (content: FormContent, key: string) => void; className?: string }) {
  const { theme, questions, endings, welcome } = content
  const at = questions.findIndex((one) => one.id === selected)
  const question = questions[at]
  const ending = endings.find((one) => one.id === selected)
  const words = wordsFor(content.language, content.words)
  const center = theme.align === "center"
  /* The texts keep the ids of earlier answers. Someone who writes sees their numbers. */
  const text = (value = "") => nameIn(value, content)
  const back = (value: string) => idsIn(value, content)

  const editQuestion = (change: Partial<FormQuestion>, key: string) => onEdit({ ...content, questions: questions.map((one) => (one.id === selected ? { ...one, ...change } : one)) }, `${selected}-${key}`)
  const editEnding = (change: Partial<FormEnding>, key: string) => onEdit({ ...content, endings: endings.map((one) => (one.id === selected ? { ...one, ...change } : one)) }, `${selected}-${key}`)
  const editWelcome = (change: Partial<NonNullable<FormContent["welcome"]>>, key: string) => onEdit({ ...content, welcome: { ...welcome!, ...change } }, `welcome-${key}`)

  return (
    <div style={themeStyle(theme)} className={cn("@container relative flex min-h-[420px] flex-col overflow-hidden rounded-(--card-radius) border border-line", className)}>
      {theme.logo && <div className="shrink-0 px-6 py-4"><ParleyLogo logo={theme.logo} /></div>}
      {theme.picture && <div aria-hidden className={cn("h-20 shrink-0", lostBox)}><ParleyArt src={theme.picture} /></div>}
      <div key={selected} className={cn("m-auto w-full max-w-[680px] px-6 py-10 @2xl:px-12", center && "text-center")}>
        {selected === "welcome" && welcome && (
          <>
            <ParleyGrow label="Title of the welcome" placeholder="Say hello" value={text(welcome.title)} onValueChange={(value) => editWelcome({ title: back(value) }, "title")} className="text-[calc(34px*var(--scale))] leading-[1.15] font-medium tracking-[-0.015em]" />
            <ParleyGrow lines label="Text under it" placeholder="Say what it is for, and how long it takes" value={text(welcome.text)} onValueChange={(value) => editWelcome({ text: back(value) || undefined }, "text")} className="mt-4 text-[calc(18px*var(--scale))] leading-relaxed text-ink-2" />
            <span className={cn("mt-7 inline-flex max-w-full", button)}>
              <ParleyGrow label="Words on the button" placeholder={words.start} value={welcome.button} onValueChange={(value) => editWelcome({ button: value }, "button")} />
            </span>
          </>
        )}
        {question && (
          <>
            {at > 0 && question.joined && <p className="mb-5 w-fit rounded-(--corner) bg-(--tint) px-2.5 py-1 text-[13px]">On one page with question {at}</p>}
            <div className="flex text-[calc(25px*var(--scale))] leading-[1.28] font-medium tracking-[-0.01em]">
              {content.numbers && <span aria-hidden className="me-2.5 pt-[0.2em] text-[0.72em] font-semibold text-brand tabular-nums">{at + 1}</span>}
              <ParleyGrow label={`Question ${at + 1}`} placeholder="Write your question" data-first value={text(question.title)} onValueChange={(value) => editQuestion({ title: back(value) }, "title")} className="text-start" />
              {question.required && <span aria-hidden className="ms-1 text-brand">*</span>}
            </div>
            <ParleyGrow lines label="Text under the question" placeholder="Add a line that helps" value={text(question.text)} onValueChange={(value) => editQuestion({ text: back(value) || undefined }, "text")} className="mt-2.5 text-start text-[calc(17px*var(--scale))] leading-relaxed text-ink-2" />
            <div className="mt-7 text-start">
              {question.kind === "grid" ? (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 @lg:grid-cols-2">
                  <Lines title="Lines" one="line" items={question.rows ?? []} onItems={(rows, key) => editQuestion({ rows }, key)} />
                  <Lines title="Answers" one="answer" items={question.options ?? []} onItems={(options, key) => editQuestion({ options }, key)} />
                </div>
              ) : hasOptions(question.kind) ? (
                <>
                  <Lines letters onUpload={onUpload} pictures={question.kind === "picture"} title="Choices" hideTitle one="choice" items={question.options ?? []} onItems={(options, key) => editQuestion({ options }, key)} />
                  {question.none && <p className="mt-2 max-w-xl rounded-(--corner) border border-line-field bg-fill px-3 py-3 text-[16px] text-ink-2">{words.none}</p>}
                  {question.other && <p className="mt-2 max-w-xl rounded-(--corner) border border-dashed border-line-field px-3 py-3 text-[16px] text-ink-2">{words.other}</p>}
                </>
              ) : question.kind === "tick" ? (
                <div className="flex max-w-xl items-start gap-3 rounded-(--corner) border border-line-field bg-fill px-3 py-2.5 text-[16px] text-brand">
                  <span aria-hidden className="size-6 shrink-0 rounded-[min(var(--corner),6px)] border-2 border-line-field bg-page" />
                  <ParleyGrow label="Words beside the box" placeholder="Write what they tick" value={question.label ?? ""} onValueChange={(label) => editQuestion({ label }, "label")} />
                </div>
              ) : isSilent(question.kind) ? null : (
                /* What people see here, to look at and not to use. */
                <div inert aria-hidden className="pointer-events-none opacity-90">
                  <ParleyQuestion trial question={question} value={undefined} onValueChange={() => {}} words={words} labelledBy="" />
                </div>
              )}
            </div>
            <span aria-hidden className={cn("mt-7", button)}>{question.button?.trim() || (at === questions.length - 1 ? words.send : words.next)}</span>
          </>
        )}
        {ending && (
          <>
            <ParleyGrow label="Title of the ending" placeholder="Say thank you" data-first value={text(ending.title)} onValueChange={(value) => editEnding({ title: back(value) }, "title")} className="text-[calc(31px*var(--scale))] leading-[1.18] font-medium tracking-[-0.015em]" />
            <ParleyGrow lines label="Text under it" placeholder="Say what happens next" value={text(ending.text)} onValueChange={(value) => editEnding({ text: back(value) || undefined }, "text")} className="mt-4 text-[calc(18px*var(--scale))] leading-relaxed text-ink-2" />
            {ending.button && <span aria-hidden className={cn("mt-7", button)}>{ending.button.label || "Button"}</span>}
            {ending.again && <p aria-hidden className="mt-4 font-semibold underline underline-offset-4">{words.again}</p>}
          </>
        )}
      </div>
    </div>
  )
}

/** Choices or lines to type in. Enter adds one, Backspace in an empty one takes it out, Alt and the arrows move it. */
function Lines({ title, hideTitle, one, items, onItems, letters, pictures, onUpload }: { onUpload?: ParleyUpload; title: string; hideTitle?: boolean; one: string; items: FormOption[]; onItems: (items: FormOption[], key: string) => void; letters?: boolean; pictures?: boolean }) {
  const root = React.useRef<HTMLDivElement>(null)
  const goTo = React.useRef<number>(undefined)
  React.useEffect(() => {
    if (goTo.current === undefined) return
    root.current?.querySelectorAll<HTMLInputElement>("[data-line]")[goTo.current]?.focus()
    goTo.current = undefined
  })
  const make = (label = ""): FormOption => ({ id: makeId("o"), label })

  function add(after = items.length - 1) {
    goTo.current = after + 1
    onItems(items.toSpliced(after + 1, 0, make()), "")
  }
  function remove(n: number) {
    goTo.current = Math.max(0, n - 1)
    onItems(items.toSpliced(n, 1), "")
  }
  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>, n: number) {
    if (event.nativeEvent.isComposing) return
    const step = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0
    if (event.key === "Enter") {
      event.preventDefault()
      add(n)
    } else if (event.key === "Backspace" && !items[n].label && items.length > 1) {
      event.preventDefault()
      remove(n)
    } else if (step && items[n + step]) {
      event.preventDefault()
      goTo.current = n + step
      if (event.altKey) onItems(items.toSpliced(n, 1).toSpliced(n + step, 0, items[n]), "")
      else root.current?.querySelectorAll<HTMLInputElement>("[data-line]")[n + step]?.focus()
    }
  }
  /* A list from somewhere else becomes one choice for each of its lines. */
  function onPaste(event: React.ClipboardEvent, n: number) {
    const lines = event.clipboardData.getData("text").split(/\r?\n/).map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim()).filter(Boolean)
    if (lines.length < 2) return
    event.preventDefault()
    const more = lines.map((line) => make(line))
    onItems(items[n].label ? items.toSpliced(n + 1, 0, ...more) : items.toSpliced(n, 1, { ...items[n], label: lines[0] }, ...more.slice(1)), "")
  }

  return (
    <div ref={root} role="group" aria-label={title} className="grid grid-cols-[minmax(0,1fr)] content-start gap-2">
      {!hideTitle && <p className="text-[14px] font-medium text-ink-2">{title}</p>}
      <div className={cn("grid gap-2", pictures ? "grid-cols-2 gap-3 @xl:grid-cols-3" : "max-w-xl grid-cols-[minmax(0,1fr)]")}>
        {items.map((item, n) => (
          <div key={item.id} className={cn("group/line relative flex min-h-12 items-center gap-3 rounded-(--corner) border border-line-field bg-fill px-3 focus-within:border-brand", pictures && "flex-col items-stretch gap-0 p-1.5")}>
            {pictures && <PicturePicker value={item.picture} onUpload={onUpload} label={`Picture of ${one} ${n + 1}`} onValueChange={(picture) => onItems(items.with(n, { ...item, picture }), "")} />}
            <span className={cn("flex min-w-0 flex-1 items-center gap-3", pictures && "px-1.5")}>
              {letters && <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-[min(var(--corner),6px)] border border-line-field bg-page text-[12px] font-semibold text-brand">{"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[n] ?? "·"}</span>}
              <input
                data-line
                aria-label={`${one[0].toUpperCase()}${one.slice(1)} ${n + 1}`}
                value={item.label}
                placeholder={`Write a${/^[aeiou]/.test(one) ? "n" : ""} ${one}`}
                onChange={(event) => onItems(items.with(n, { ...item, label: event.target.value }), item.id)}
                onKeyDown={(event) => onKeyDown(event, n)}
                onPaste={(event) => onPaste(event, n)}
                className="h-11 min-w-0 flex-1 bg-transparent text-[16px] text-brand outline-none placeholder:text-ink-3 forced-colors:focus:outline-2"
              />
              {items.length > 1 && (
                <button type="button" aria-label={`Take out ${item.label || `${one} ${n + 1}`}`} onClick={() => remove(n)} className="-me-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-[8px] text-ink-2 opacity-0 group-focus-within/line:opacity-100 group-hover/line:opacity-100 hover:bg-hover focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-(--focus) pointer-coarse:opacity-100">
                  <XIcon play="none" className="size-4" />
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => add()} className="flex min-h-10 w-fit cursor-pointer items-center gap-2 rounded-(--corner) px-2.5 font-medium text-brand hover:bg-hover focus-visible:outline-2 focus-visible:outline-(--focus)">
        <PlusIcon play="none" className="size-4" />
        Add {/^[aeiou]/.test(one) ? "an" : "a"} {one}
      </button>
    </div>
  )
}

/** The picture of a choice, or the place where it goes. */
function PicturePicker({ value, onValueChange, onUpload, label }: { value?: string; onValueChange: (picture: string) => void; onUpload?: ParleyUpload; label: string }) {
  return (
    <Popover>
      <PopoverTrigger aria-label={label} className="block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[max(2px,calc(var(--corner)-6px))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus)">
        {value && <span className={cn("block size-full", lostBox)}><ParleyArt src={value} /></span>}
        <span className="grid size-full place-items-center border border-dashed border-line-field text-[14px] text-ink-2">Pick a picture</span>
      </PopoverTrigger>
      <ParleyPictures value={value} onValueChange={onValueChange} onUpload={onUpload} />
    </Popover>
  )
}

export { ParleyCanvas }

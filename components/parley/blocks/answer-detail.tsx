"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { isFiles, isSilent, nameIn, sayValue, type FormAnswer, type FormContent, type FormFile, type FormSource } from "@/lib/form-model"
import { FORM_LANGUAGES } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { ArrowDownIcon } from "@/components/icons/arrow-down"
import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { PlusIcon } from "@/components/icons/plus"
import { PrinterIcon } from "@/components/icons/printer"
import { StarIcon } from "@/components/icons/star"
import { TrashIcon } from "@/components/icons/trash"
import { XIcon } from "@/components/icons/x"
import { parleyLook } from "@/components/parley/look"
import { ParleyRecording } from "@/components/parley/blocks/recorder"
import { ParleySignatureMark, type ParleySignatureValue } from "@/components/parley/blocks/signature"
import { sayTime } from "@/components/parley/blocks/numbers"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"

const when = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })

/** One answer from its first question to its last, over the list. The arrows go to the next one. */
function ParleyAnswerDetail({
  content,
  answer,
  sources = [],
  at,
  of,
  onClose,
  onMove,
  onChange,
  onDelete,
}: {
  content: FormContent
  /** Without one it is closed. */
  answer?: FormAnswer
  /** The links for each place, to name the one they came by. */
  sources?: Pick<FormSource, "key" | "name">[]
  /** Its place in the list, from 1. */
  at: number
  of: number
  onClose: () => void
  onMove: (by: 1 | -1) => void
  onChange: (change: Pick<Partial<FormAnswer>, "starred" | "tags">) => void
  onDelete: () => SaveAnswer
}) {
  /* Kept while it closes, so it does not go empty on the way out. */
  const [last, setLast] = React.useState(answer)
  if (answer && answer !== last) setLast(answer)
  const [deleting, setDeleting] = React.useState(false)
  const shown = answer ?? last
  const title = shown ? nameOfAnswer(content, shown) : ""

  return (
    <Sheet open={!!answer} onOpenChange={(open) => !open && onClose()}>
      <SheetContent showCloseButton={false} aria-describedby={undefined} className={cn(parleyLook, "w-full gap-0 p-0 sm:max-w-[520px]")}>
        {shown && (
          <>
            <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-line bg-surface px-3 py-2">
              <ParleyIconButton label="The one before" disabled={at <= 1} onClick={() => onMove(-1)}><ArrowUpIcon /></ParleyIconButton>
              <ParleyIconButton label="The next one" disabled={at >= of} onClick={() => onMove(1)}><ArrowDownIcon /></ParleyIconButton>
              <p role="status" className="me-auto px-1 text-[13px] text-ink-2 tabular-nums">{at} of {of}</p>
              <ParleyIconButton label={shown.starred ? "Take the star off" : "Star it"} aria-pressed={!!shown.starred} className="aria-pressed:text-brand" onClick={() => onChange({ starred: !shown.starred })}>
                <StarIcon className={cn(shown.starred && "fill-current")} />
              </ParleyIconButton>
              <ParleyIconButton label="Print it" onClick={() => window.print()}><PrinterIcon /></ParleyIconButton>
              <ParleyIconButton label="Delete it" onClick={() => setDeleting(true)}><TrashIcon /></ParleyIconButton>
              <SheetClose aria-label="Close" className="grid size-(--control) place-items-center rounded-[10px] text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-4"><XIcon /></SheetClose>
            </header>
            <div className="grid gap-6 p-5 sm:p-6">
              <div className="grid gap-1">
                <SheetTitle className="text-[20px] font-medium">{title}</SheetTitle>
                <SheetDescription className="text-ink-2">{when.format(new Date(shown.finishedAt ?? shown.startedAt))}</SheetDescription>
              </div>
              <Tags key={shown.id} tags={shown.tags ?? []} onChange={(tags) => onChange({ tags })} />
              <dl className="grid gap-5">
                {content.questions.filter((question) => !isSilent(question.kind)).map((question) => {
                  const value = shown.values[question.id]
                  const files = isFiles(question.kind) && Array.isArray(value) ? (value as FormFile[]) : undefined
                  const said = sayValue(question, value)
                  return (
                    <div key={question.id} className="grid gap-1 leading-snug">
                      <dt className="text-[13px] text-ink-2">{nameIn(question.title, content)}</dt>
                      <dd className="text-[15px] whitespace-pre-line wrap-anywhere">
                        {files
                          ? files.map((file) => question.kind !== "file" ? (
                              <ParleyRecording key={`${shown.id}-${file.url ?? file.name}`} file={file} video={question.kind === "video"} label={nameIn(question.title, content)} />
                            ) : (
                              <span key={file.name} className="block">
                                {file.url ? <a href={file.url} target="_blank" rel="noreferrer" className="rounded-sm underline underline-offset-4 focus-ring">{file.name}</a> : file.name}
                              </span>
                            ))
                          : question.kind === "signature" && said ? <ParleySignatureMark value={value as ParleySignatureValue} label={said} />
                          : said || <span className="text-ink-3">{shown.lastId === question.id ? "Stopped here" : "No answer"}</span>}
                      </dd>
                    </div>
                  )
                })}
              </dl>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5 border-t border-line pt-5 text-[13px] [&_dt]:text-ink-2">
                <dt>Took</dt>
                <dd>{shown.finishedAt ? sayTime((Date.parse(shown.finishedAt) - Date.parse(shown.startedAt)) / 1000) : "Not finished"}</dd>
                <dt>On a</dt>
                <dd>{shown.device}</dd>
                {shown.language && content.translations && (<><dt>Language</dt><dd>{FORM_LANGUAGES.find((one) => one.value === shown.language)?.label ?? shown.language}</dd></>)}
                {(shown.score !== 0 || content.quiz) && (<><dt>{content.quiz?.by === "right" ? "Right answers" : "Points"}</dt><dd>{shown.score}</dd></>)}
                {shown.endingId && (<><dt>Ended at</dt><dd>{content.endings.find((one) => one.id === shown.endingId)?.title ?? "An ending that is gone"}</dd></>)}
                {content.variables?.map((one) => shown.variables && one.id in shown.variables && (
                  <React.Fragment key={one.id}><dt>{one.name}</dt><dd className="wrap-anywhere">{shown.variables[one.id] === "" ? "Empty" : shown.variables[one.id]}</dd></React.Fragment>
                ))}
                {shown.source && (<><dt>Came by</dt><dd className="wrap-anywhere">{sources.find((one) => one.key === shown.source)?.name ?? shown.source}</dd></>)}
                {Object.entries(shown.hidden).map(([name, value]) => (
                  <React.Fragment key={name}><dt>{name}</dt><dd className="wrap-anywhere">{value}</dd></React.Fragment>
                ))}
              </dl>
            </div>
            <ParleyConfirm open={deleting} onOpenChange={setDeleting} title="Delete this answer?" description="It is gone for good, also from the numbers." action="Delete" onConfirm={onDelete} />
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** The name or the email someone gave, or "Someone". */
function nameOfAnswer(content: FormContent, answer: FormAnswer) {
  for (const { id, kind } of content.questions) {
    const value = answer.values[id]
    if (kind === "contact" && value && typeof value === "object" && !Array.isArray(value)) {
      const name = [value.first, value.last].filter(Boolean).join(" ") || value.email
      if (name) return name
    }
    if (kind === "email" && typeof value === "string" && value) return value
  }
  return "Someone"
}

function Tags({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const [text, setText] = React.useState<string>()
  const add = () => {
    const tag = text?.trim()
    if (tag && !tags.includes(tag)) onChange([...tags, tag])
    setText(undefined)
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((tag) => (
        <ParleyTag key={tag} className="h-7 pe-0.5">
          {tag}
          <button type="button" aria-label={`Remove the tag ${tag}`} onClick={() => onChange(tags.filter((one) => one !== tag))} className="grid size-6 cursor-pointer place-items-center rounded-[6px] hover:bg-hover focus-ring [&_svg]:size-3"><XIcon /></button>
        </ParleyTag>
      ))}
      {text === undefined ? (
        <ParleyButton kind="quiet" size="sm" className="h-7 px-2" onClick={() => setText("")}>
          <PlusIcon />
          Tag
        </ParleyButton>
      ) : (
        <input
          autoFocus
          aria-label="New tag"
          maxLength={30}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={add}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) add()
            if (event.key !== "Escape") return
            /* It closes the box and not the whole panel. */
            event.stopPropagation()
            event.nativeEvent.stopImmediatePropagation()
            setText(undefined)
          }}
          className="h-7 w-32 rounded-[7px] border border-line-field bg-field px-2 text-[13px] outline-none focus-ring"
        />
      )}
    </div>
  )
}

export { nameOfAnswer, ParleyAnswerDetail }

"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { columnsOf, type FormTopic } from "@/lib/form-answers"
import { filterAnswers, nameIn, summarize, type FormAnswer, type FormColumns, type FormContent, type FormFilter, type FormView, type FormSource } from "@/lib/form-model"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ColumnsIcon } from "@/components/icons/columns"
import { DownloadIcon } from "@/components/icons/download"
import { ShareIcon } from "@/components/icons/share"
import { ShieldIcon } from "@/components/icons/shield"
import { ParleyAnswerDetail } from "@/components/parley/blocks/answer-detail"
import { ParleyAnswerFilters } from "@/components/parley/blocks/answer-filters"
import { ParleyAnswerTable } from "@/components/parley/blocks/answer-table"
import { ParleyColumns } from "@/components/parley/blocks/columns"
import { ParleyCompare } from "@/components/parley/blocks/compare"
import { ParleyDownload } from "@/components/parley/blocks/download"
import { ParleyDropOff } from "@/components/parley/blocks/drop-off"
import { ParleyNumbers } from "@/components/parley/blocks/numbers"
import { ParleyOverTime } from "@/components/parley/blocks/over-time"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyQuizResults } from "@/components/parley/blocks/quiz-results"
import { ParleyResults } from "@/components/parley/blocks/results"
import { ParleySavedViews } from "@/components/parley/blocks/saved-views"
import { ParleyTopics } from "@/components/parley/blocks/topics"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySegment } from "@/components/parley/ui/segment"
import { toast } from "@/components/ui/toast"

/** "spam" is the list of the ones that are not real. It opens from the table. */
type ParleyAnswersView = "summary" | "compare" | "time" | "topics" | "stops" | "quiz" | "table" | "spam"
const VIEWS: { value: ParleyAnswersView; label: string }[] = [
  { value: "summary", label: "Overview" },
  { value: "compare", label: "Compare" },
  { value: "time", label: "Over time" },
  { value: "topics", label: "Topics" },
  { value: "stops", label: "Where people stop" },
  { value: "quiz", label: "Quiz" },
  { value: "table", label: "All answers" },
]

/** What came in: the numbers, each question, groups, topics, where people stop, and every answer. One filter works on all of it. */
function ParleyAnswersScreen({
  name,
  content,
  answers: every,
  sources,
  views,
  view,
  onViewChange,
  open = "",
  onOpenChange,
  onChange,
  onTag,
  onDelete,
  saved = [],
  onSaveView,
  onDeleteView,
  columns: kept,
  onColumns,
  onFindTopics,
  reportHref,
  onNavigate,
  empty,
}: {
  /** The name of the form. The file is called this too. */
  name: string
  content: FormContent
  /** The newest first. */
  answers: FormAnswer[]
  /** The links for each place, to name the one an answer came by. */
  sources?: Pick<FormSource, "key" | "name">[]
  /** How often the form was opened. */
  views: number
  view: ParleyAnswersView
  onViewChange: (view: ParleyAnswersView) => void
  /** The id of the answer that is open. */
  open?: string
  onOpenChange: (id: string) => void
  onChange: (ids: string[], change: Pick<Partial<FormAnswer>, "starred" | "tags" | "spam">) => SaveAnswer
  onTag: (ids: string[], tag: string) => SaveAnswer
  onDelete: (ids: string[]) => SaveAnswer
  /** Filters with a name. Leave the callbacks out and there are none. */
  saved?: FormView[]
  onSaveView?: (view: Omit<FormView, "id"> & { id?: string }) => SaveAnswer
  onDeleteView?: (id: string) => SaveAnswer
  columns?: FormColumns
  onColumns?: (columns: FormColumns) => SaveAnswer
  /** Finds what people wrote about. Without it there are no topics. */
  onFindTopics?: (questionId: string) => Promise<FormTopic[] | { error: string }>
  /** Where a report for others is made. */
  reportHref?: string
  onNavigate?: (href: string) => void
  /** What to do when nobody has answered. */
  empty?: React.ReactNode
}) {
  const [filter, setFilter] = React.useState<FormFilter>({})
  const [topic, setTopic] = React.useState("")
  const [asking, setAsking] = React.useState<"columns" | "download">()
  const words = React.useDeferredValue(filter)
  const [answers, spam] = React.useMemo(() => [every.filter((answer) => !answer.spam), every.filter((answer) => answer.spam)], [every])
  const columns = React.useMemo(() => columnsOf(content, kept), [content, kept])
  const shown = React.useMemo(() => filterAnswers(content, answers, words), [content, answers, words])
  const tags = React.useMemo(() => [...new Set(answers.flatMap((answer) => answer.tags ?? []))].sort(), [answers])
  const about = content.questions.find((question) => question.id === filter.said?.about)
  const said = about && `${nameIn(about.title, content)}: ${summarize(about, []).bars?.find((bar) => bar.id === filter.said?.id)?.label ?? ""}`
  const list = view === "spam" ? spam : shown
  const narrowed = Object.values(filter).some(Boolean)
  const at = list.findIndex((answer) => answer.id === open)
  /* The one that is open stays open when the filter no longer fits it. */
  const opened = every.find((answer) => answer.id === open)

  async function change(ids: string[], next: Parameters<typeof onChange>[1]) {
    const done = await attempt(() => onChange(ids, next), "It was not saved. Try again.")
    if (!done.ok) toast.error(done.message)
    return done.ok
  }
  async function markSpam(ids: string[], on: boolean) {
    const last = ids.length === spam.length
    if (!(await change(ids, { spam: on }))) return
    if (on) toast.success(ids.length === 1 ? "It counts nowhere now" : `${ids.length} answers count nowhere now`, { action: { label: "Undo", onClick: () => void change(ids, { spam: false }) } })
    else if (last) onViewChange("table")
  }
  const toSpam = spam.length > 0 && (
    <ParleyButton kind="quiet" onClick={() => onViewChange("spam")}>
      <ShieldIcon />
      {spam.length.toLocaleString("en-US")} not real
    </ParleyButton>
  )

  if (!every.length)
    return (
      <ParleyPage title="Answers" wide>
        <ParleyEmpty title="No answers yet" art={<ParleyArt src="art:hills" />} action={empty}>
          They show up here as soon as someone starts the form.
        </ParleyEmpty>
      </ParleyPage>
    )
  return (
    <ParleyPage
      title="Answers"
      wide
      action={
        <div className="flex flex-wrap gap-2">
          <ParleyButton kind="outline" disabled={!shown.length} onClick={() => setAsking("download")}>
            <DownloadIcon />
            Download
          </ParleyButton>
          {reportHref && (
            <ParleyButton kind="outline" asChild>
              <a href={reportHref} onClick={(event) => followLink(event, reportHref, onNavigate)}>
                <ShareIcon />
                Share a report
              </a>
            </ParleyButton>
          )}
        </div>
      }
    >
      <div className="max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 md:max-lg:-mx-8 md:max-lg:px-8">
        <ParleySegment label="Show" className="w-max" options={VIEWS.filter((one) => (one.value !== "topics" || onFindTopics) && (one.value !== "quiz" || content.quiz))} value={view === "spam" ? "table" : view} onValueChange={onViewChange} />
      </div>
      {view === "spam" ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <ParleyButton kind="quiet" size="sm" onClick={() => onViewChange("table")}>
              <ArrowLeftIcon />
              All answers
            </ParleyButton>
            <p className="text-ink-2">These count nowhere. Put back the ones that are real.</p>
          </div>
          {spam.length ? <ParleyAnswerTable spam content={content} columns={columns} answers={spam} onOpen={onOpenChange} onChange={(ids, next) => void change(ids, next)} onTag={onTag} onSpam={markSpam} onDelete={onDelete} /> : <ParleyEmpty title="Nothing here">Answers you mark as not real come here.</ParleyEmpty>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
            <ParleyAnswerFilters filter={filter} tags={tags} said={filter.ids ? topic : said} onFilter={setFilter} />
            {onSaveView && onDeleteView && <ParleySavedViews views={saved} filter={filter} onPick={setFilter} onSave={onSaveView} onDelete={onDeleteView} />}
          </div>
          {!answers.length ? (
            <ParleyEmpty title="No real answers yet" action={toSpam}>
              You marked every answer as not real.
            </ParleyEmpty>
          ) : !shown.length ? (
            <ParleyEmpty title="No answer fits" action={<ParleyButton kind="outline" onClick={() => setFilter({})}>Show all of them</ParleyButton>}>
              Try fewer words or a longer time.
            </ParleyEmpty>
          ) : view === "summary" ? (
            <>
              <ParleyNumbers answers={shown} views={narrowed ? undefined : views} days={filter.days ?? 30} />
              <ParleyResults content={content} answers={shown} onPick={({ about, id }) => setFilter({ ...filter, said: { about, id } })} onOpen={onOpenChange} />
            </>
          ) : view === "compare" ? (
            <ParleyCompare content={content} answers={shown} />
          ) : view === "time" ? (
            <ParleyOverTime content={content} answers={shown} />
          ) : view === "topics" && onFindTopics ? (
            <ParleyTopics
              content={content}
              answers={shown}
              onFind={onFindTopics}
              onOpen={onOpenChange}
              onPick={(picked) => {
                setTopic(`Topic: ${picked.name}`)
                setFilter({ ...filter, ids: picked.ids })
                onViewChange("table")
              }}
            />
          ) : view === "quiz" && content.quiz ? (
            <ParleyQuizResults content={content} answers={shown} />
          ) : view === "stops" ? (
            <ParleyDropOff content={content} answers={shown} />
          ) : (
            <ParleyAnswerTable
              content={content}
              columns={columns}
              answers={shown}
              action={
                <>
                  {toSpam}
                  {onColumns && (
                    <ParleyButton kind="outline" onClick={() => setAsking("columns")}>
                      <ColumnsIcon />
                      Columns
                    </ParleyButton>
                  )}
                </>
              }
              onOpen={onOpenChange}
              onChange={(ids, next) => void change(ids, next)}
              onTag={onTag}
              onSpam={markSpam}
              onDelete={onDelete}
            />
          )}
        </>
      )}
      {onColumns && <ParleyColumns open={asking === "columns"} onOpenChange={(open) => !open && setAsking(undefined)} columns={columns} onSave={onColumns} />}
      <ParleyDownload open={asking === "download"} onOpenChange={(open) => !open && setAsking(undefined)} name={name} content={content} columns={columns} answers={answers} shown={shown} />
      <ParleyAnswerDetail
        sources={sources}
        content={content}
        answer={opened}
        at={at + 1}
        of={list.length}
        onClose={() => onOpenChange("")}
        onMove={(by) => list[at + by] && onOpenChange(list[at + by].id)}
        onChange={(next) => opened && void change([opened.id], next)}
        onDelete={async () => {
          const answer = await onDelete([open])
          if (!answer) onOpenChange("")
          return answer
        }}
      />
    </ParleyPage>
  )
}

export { ParleyAnswersScreen, type ParleyAnswersView }

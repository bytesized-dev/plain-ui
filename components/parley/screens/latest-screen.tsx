"use client"

import * as React from "react"

import type { FormLatestFilter } from "@/lib/form-home"
import { ParleyLatest, type ParleyLatestAnswer } from "@/components/parley/blocks/latest"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySearch } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

const ALL = "all"
const SHOW = [
  { value: "all", label: "Finished" },
  { value: "starred", label: "With a star" },
  { value: "stopped", label: "Not finished" },
]

/** The answers to all forms in one list, the newest first, with a search and two filters. */
function ParleyLatestScreen({ answers, more, loadingMore, forms, filter, onFilter, onMore, onStar, onRetry, onNavigate }: {
  /** Leave it out while they load. */
  answers?: ParleyLatestAnswer[] | "failed"
  /** There are older ones. */
  more?: boolean
  loadingMore?: boolean
  forms: { id: string; name: string }[]
  filter: FormLatestFilter
  onFilter: (change: FormLatestFilter) => void
  onMore: () => void
  onStar: React.ComponentProps<typeof ParleyLatest>["onStar"]
  onRetry: () => void
  onNavigate?: (href: string) => void
}) {
  const narrowed = !!(filter.formId || filter.text || (filter.show && filter.show !== "all"))
  const [text, setText] = React.useState(filter.text ?? "")
  return (
    <ParleyPage title="Answers" description="What people said, over all your forms.">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <ParleySearch label="Search all answers" value={text} onChange={({ target }) => (setText(target.value), onFilter({ ...filter, text: target.value }))} className="min-w-0 flex-1 basis-48" />
          <ParleySelect label="Which form" className="w-44" options={[{ value: ALL, label: "All forms" }, ...forms.map((one) => ({ value: one.id, label: one.name }))]} value={filter.formId ?? ALL} onValueChange={(formId) => onFilter({ ...filter, formId: formId === ALL ? undefined : formId })} />
          <ParleySelect label="Which answers" className="w-36" options={SHOW} value={filter.show ?? "all"} onValueChange={(show) => onFilter({ ...filter, show: show as FormLatestFilter["show"] })} />
        </div>
        <p role="status" className="sr-only">{Array.isArray(answers) ? `${answers.length}${more ? " or more" : ""} answers` : ""}</p>
        {answers === "failed" ? (
          <ParleyEmpty title="The answers did not load" action={<ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
        ) : !answers ? (
          <div className="grid gap-px overflow-hidden rounded-(--card-radius) border border-line">
            {[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-20 rounded-none" />)}
          </div>
        ) : answers.length ? (
          <>
            <ParleyLatest answers={answers} onNavigate={onNavigate} onStar={onStar} />
            {more && <ParleyButton kind="outline" className="justify-self-center" pending={loadingMore} onClick={onMore}>Show older ones</ParleyButton>}
          </>
        ) : narrowed ? (
          <ParleyEmpty title="No answer fits" action={<ParleyButton kind="outline" onClick={() => (setText(""), onFilter({}))}>Show all answers</ParleyButton>}>Try other words, or look at all of them.</ParleyEmpty>
        ) : (
          <ParleyEmpty title="No answers yet" art={<ParleyArt src="art:tiles" />}>Share a form, and they show up here.</ParleyEmpty>
        )}
      </div>
    </ParleyPage>
  )
}

export { ParleyLatestScreen }

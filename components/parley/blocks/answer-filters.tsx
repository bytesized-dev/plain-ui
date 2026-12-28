"use client"

import type { FormFilter } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { StarIcon } from "@/components/icons/star"
import { XIcon } from "@/components/icons/x"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleySearch } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"
import { Toggle } from "@/components/ui/toggle"

/** Narrows the answers. The charts, the list and the file all follow it. */
function ParleyAnswerFilters({ filter, tags = [], said, onFilter }: { filter: FormFilter; /** Every tag that is in use. */ tags?: string[]; /** The answer that was pressed in a chart, or the topic, in words. */ said?: string; onFilter: (filter: FormFilter) => void }) {
  const change = (part: Partial<FormFilter>) => onFilter({ ...filter, ...part })
  const any = Object.values(filter).some(Boolean)
  return (
    <div role="group" aria-label="Narrow the answers" className="flex flex-wrap items-center gap-2">
      <ParleySearch label="Search the answers" className="w-full sm:w-60" value={filter.words ?? ""} onChange={(event) => change({ words: event.target.value || undefined })} />
      <ParleySelect label="When" value={String(filter.days ?? "all")} onValueChange={(days) => change({ days: days === "all" ? undefined : Number(days) })} options={[{ value: "all", label: "Any time" }, { value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }, { value: "90", label: "Last 90 days" }]} />
      <ParleySelect label="Finished or not" value={filter.state ?? "all"} onValueChange={(state) => change({ state: state === "all" ? undefined : (state as FormFilter["state"]) })} options={[{ value: "all", label: "Finished or not" }, { value: "finished", label: "Finished" }, { value: "stopped", label: "Not finished" }]} />
      {tags.length > 0 && <ParleySelect label="Tag" value={filter.tag ?? "all"} onValueChange={(tag) => change({ tag: tag === "all" ? undefined : tag })} options={[{ value: "all", label: "Any tag" }, ...tags.map((tag) => ({ value: tag, label: tag }))]} />}
      <Toggle pressed={!!filter.starred} onPressedChange={(starred) => change({ starred: starred || undefined })} variant="outline" className="h-(--control) gap-1.5 rounded-lg border-line-field px-3">
        <StarIcon play="none" className={cn("size-4", filter.starred && "fill-current")} />
        Starred
      </Toggle>
      {said && (
        <button type="button" onClick={() => change({ said: undefined, ids: undefined })} className="inline-flex min-h-(--control) max-w-full cursor-pointer items-center gap-2 rounded-lg bg-(--tint) px-3 text-start text-(--tint-ink) focus-ring">
          <span className="min-w-0 truncate">{said}</span>
          <XIcon aria-hidden className="size-3.5 shrink-0" />
          <span className="sr-only">Remove</span>
        </button>
      )}
      {any && (
        <ParleyButton kind="quiet" onClick={() => onFilter({})}>
          Clear
        </ParleyButton>
      )}
    </div>
  )
}

export { ParleyAnswerFilters }

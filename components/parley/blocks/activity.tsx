"use client"

import { followLink } from "@/lib/block-utils"
import { doingGroup, sayDoing, type FormDoing, type FormDoingFilter, type FormDoingGroup } from "@/lib/form-team"
import { DownloadIcon } from "@/components/icons/download"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Skeleton } from "@/components/ui/skeleton"

const ALL = "all"
const GROUPS: Record<FormDoingGroup, string> = { forms: "Forms", people: "People", money: "Money", security: "Security" }
const day = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" })
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })

/** Who did what in the workspace, a list for each day. */
function ParleyActivity({ doings, more, loadingMore, people, filter, onFilter, onMore, onRetry, onDownload, hrefOf, onNavigate }: {
  /** Leave it out while it loads. */
  doings?: FormDoing[] | "failed"
  more?: boolean
  loadingMore?: boolean
  people: { id: string; name: string }[]
  filter: FormDoingFilter
  onFilter: (filter: FormDoingFilter) => void
  onMore: () => void
  onRetry: () => void
  /** Gives everything that fits the filter as a file. */
  onDownload?: () => void
  /** The page of a form that is still there. */
  hrefOf?: (doing: FormDoing) => string | undefined
  onNavigate?: (href: string) => void
}) {
  const days = Array.isArray(doings) ? [...new Set(doings.map((one) => new Date(one.at).toDateString()))] : []
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <ParleySelect label="Who" className="w-40" value={filter.who ?? ALL} options={[{ value: ALL, label: "Everyone" }, ...people.map((one) => ({ value: one.id, label: one.name }))]} onValueChange={(who) => onFilter({ ...filter, who: who === ALL ? undefined : who })} />
        <ParleySelect label="What" className="w-36" value={filter.group ?? ALL} options={[{ value: ALL, label: "Everything" }, ...Object.entries(GROUPS).map(([value, label]) => ({ value, label }))]} onValueChange={(group) => onFilter({ ...filter, group: group === ALL ? undefined : (group as FormDoingGroup) })} />
        <ParleySelect label="When" className="w-36" value={String(filter.days ?? ALL)} options={[{ value: ALL, label: "Any time" }, { value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }]} onValueChange={(days) => onFilter({ ...filter, days: days === ALL ? undefined : Number(days) })} />
        {onDownload && <ParleyButton kind="outline" className="ms-auto max-sm:ms-0" onClick={onDownload}><DownloadIcon />Download</ParleyButton>}
      </div>
      {doings === "failed" ? (
        <ParleyEmpty title="The activity did not load" action={<ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
      ) : !doings ? (
        <div className="grid gap-3">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-12 rounded-[10px]" />)}</div>
      ) : doings.length === 0 ? (
        <ParleyEmpty title="Nothing here" action={<ParleyButton kind="outline" onClick={() => onFilter({})}>Show everything</ParleyButton>}>Nobody did something that fits.</ParleyEmpty>
      ) : (
        <>
          {days.map((one) => (
            <section key={one} aria-label={day.format(new Date(one))} className="grid grid-cols-[minmax(0,1fr)] gap-1">
              <h2 className="text-[13px] font-medium text-ink-2">{day.format(new Date(one))}</h2>
              <ul className="divide-y divide-line">
                {doings.filter((doing) => new Date(doing.at).toDateString() === one).map((doing) => {
                  const href = hrefOf?.(doing)
                  return (
                    <li key={doing.id} className="flex items-start gap-3 py-3">
                      <ParleyAvatar name={doing.name} size="sm" />
                      <p className="min-w-0 flex-1 pt-1 leading-snug wrap-anywhere">
                        <span className="font-medium">{doing.name}</span> {sayDoing(doing.kind)}{" "}
                        {doing.about && (href ? <a href={href} onClick={(event) => followLink(event, href, onNavigate)} className="rounded-[4px] font-medium underline-offset-4 hover:underline focus-ring">{doing.about}</a> : <span className="font-medium">{doing.about}</span>)}
                      </p>
                      <span className="flex shrink-0 items-center gap-2 pt-1 text-[13px] text-ink-2">
                        <ParleyTag className="max-sm:hidden">{GROUPS[doingGroup(doing.kind)]}</ParleyTag>
                        <time dateTime={doing.at} className="tabular-nums">{time.format(new Date(doing.at))}</time>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          {more && <ParleyButton kind="outline" className="justify-self-center" pending={loadingMore} onClick={onMore}>Show older ones</ParleyButton>}
        </>
      )}
    </div>
  )
}

export { ParleyActivity }

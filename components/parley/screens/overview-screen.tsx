"use client"

import { followLink } from "@/lib/block-utils"
import type { FormNotice, FormPulse } from "@/lib/form-home"
import { PlusIcon } from "@/components/icons/plus"
import { ParleyLatest, type ParleyLatestAnswer } from "@/components/parley/blocks/latest"
import { ParleyNotices } from "@/components/parley/blocks/notices"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyPulse } from "@/components/parley/blocks/pulse"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySegment } from "@/components/parley/ui/segment"
import { Skeleton } from "@/components/ui/skeleton"

type ParleyBusy = { id: string; name: string; href: string; now: number; before: number }

/** How all forms did, what needs a look and the newest answers, on one page. */
function ParleyOverviewScreen({ greeting, days, onDays, pulse, busy, notices, noticeHref, latest, latestHref, newHref, hasForms, onRetry, onNavigate }: {
  /** Such as "Good morning, Jo". */
  greeting: string
  days: 7 | 30
  onDays: (days: 7 | 30) => void
  /** Leave it out while it loads. */
  pulse?: FormPulse | "failed"
  /** The forms with the most answers in this time. */
  busy: ParleyBusy[]
  notices: FormNotice[]
  noticeHref: (notice: FormNotice) => string
  latest?: ParleyLatestAnswer[] | "failed"
  latestHref: string
  newHref: string
  /** Nothing was made yet when it is false. */
  hasForms: boolean
  onRetry: () => void
  onNavigate?: (href: string) => void
}) {
  const start = (
    <ParleyButton asChild>
      <a href={newHref} onClick={(event) => followLink(event, newHref, onNavigate)}><PlusIcon />New form</a>
    </ParleyButton>
  )
  const most = Math.max(1, ...busy.map((one) => one.now))
  const again = (title: string) => <ParleyEmpty title={title} action={<ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
  return (
    <ParleyPage wide title={greeting} action={hasForms && start}>
      {!hasForms ? (
        <ParleyEmpty title="Make your first form" art={<ParleyArt src="art:tiles" />} action={start}>When answers come in, you see here how it goes.</ParleyEmpty>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-9 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-9">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[16px] font-medium">Last {days} days</h2>
                <ParleySegment label="How long" options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }]} value={String(days) as "7" | "30"} onValueChange={(next) => onDays(next === "7" ? 7 : 30)} />
              </div>
              {pulse === "failed" ? again("The numbers did not load") : pulse ? <ParleyPulse pulse={pulse} /> : <Skeleton className="h-[356px] rounded-(--card-radius) max-sm:h-[480px]" />}
            </div>
            <section aria-label="Latest answers" className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[16px] font-medium">Latest answers</h2>
                <ParleyButton asChild kind="quiet" size="sm">
                  <a href={latestHref} onClick={(event) => followLink(event, latestHref, onNavigate)}>See all</a>
                </ParleyButton>
              </div>
              {latest === "failed" ? again("The answers did not load") : !latest ? <Skeleton className="h-[280px] rounded-(--card-radius)" /> : latest.length ? <ParleyLatest answers={latest} onNavigate={onNavigate} /> : <ParleyEmpty title="No answers yet">Share a form, and they show up here.</ParleyEmpty>}
            </section>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-9">
            <section aria-label="Needs a look" className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <h2 className="flex min-h-(--control) items-center text-[16px] font-medium">Needs a look</h2>
              {notices.length ? <ParleyNotices notices={notices} hrefOf={noticeHref} onNavigate={onNavigate} /> : <p className="rounded-[14px] border border-dashed border-line-strong p-4 text-ink-2">All is well. Nothing waits for you.</p>}
            </section>
            {busy.length > 0 && (
              <section aria-label="Busiest forms" className="grid grid-cols-[minmax(0,1fr)] gap-3">
                <h2 className="text-[16px] font-medium">Busiest forms</h2>
                <ol className="grid gap-4">
                  {busy.map((one) => (
                    <li key={one.id} className="grid gap-1.5">
                      <span className="flex items-baseline justify-between gap-3">
                        <a href={one.href} onClick={(event) => followLink(event, one.href, onNavigate)} className="min-w-0 truncate rounded-[4px] hover:underline focus-ring">{one.name}</a>
                        <span className="shrink-0 text-[13px] text-ink-2 tabular-nums">
                          {one.now} <span className="sr-only">answers</span>
                        </span>
                      </span>
                      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-fill">
                        <span style={{ width: `${(one.now / most) * 100}%` }} className="block h-full rounded-full bg-brand" />
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      )}
    </ParleyPage>
  )
}

export { ParleyOverviewScreen, type ParleyBusy }

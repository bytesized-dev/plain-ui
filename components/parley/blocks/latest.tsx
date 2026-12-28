"use client"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { cn } from "@/lib/utils"
import { StarIcon } from "@/components/icons/star"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"

type ParleyLatestAnswer = {
  id: string
  href: string
  /** Empty when they left no name and no address. */
  who: string
  /** What they said, in one line. */
  said: string
  /** The question that was about. */
  question?: string
  form: string
  /** In words, such as "2 hours ago". */
  at: string
  /** They did not finish. */
  stopped?: boolean
  starred?: boolean
  tags?: string[]
}

/** The newest answers of all forms: who, what they said and to which form. */
function ParleyLatest({ answers, onNavigate, onStar, label = "Latest answers", className }: { answers: ParleyLatestAnswer[]; onNavigate?: (href: string) => void; /** Puts a star on it, or takes it off. */ onStar?: (id: string, on: boolean) => SaveAnswer; label?: string; className?: string }) {
  return (
    <ul aria-label={label} className={cn("divide-y divide-line overflow-hidden rounded-(--card-radius) border border-line bg-surface", className)}>
      {answers.map((one) => {
        const who = one.who || "Someone"
        return (
          <li key={one.id} className="relative flex items-start gap-3 p-4 hover:bg-hover/50">
            <ParleyAvatar name={one.who || "?"} size="sm" className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <a href={one.href} onClick={(event) => followLink(event, one.href, onNavigate)} className="font-medium wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-(--focus)">
                  {who}
                </a>
                <span className="text-[13px] text-ink-2">
                  {one.form} · {one.at}
                </span>
              </div>
              {one.said ? <p className="mt-0.5 line-clamp-2 wrap-anywhere text-ink-2">{one.said}</p> : <p className="mt-0.5 text-ink-2">{one.stopped ? "Stopped before the first answer." : "No words in this one."}</p>}
              {(one.stopped || one.tags?.length) && (
                <p className="mt-2 flex flex-wrap gap-1.5">
                  {one.stopped && <ParleyTag tone="warn">Not finished</ParleyTag>}
                  {one.tags?.map((tag) => <ParleyTag key={tag}>{tag}</ParleyTag>)}
                </p>
              )}
            </div>
            {onStar && (
              <button
                type="button"
                aria-label={`Star the answer of ${who}`}
                aria-pressed={!!one.starred}
                onClick={async () => {
                  const done = await attempt(() => onStar(one.id, !one.starred), "It was not saved. Try again.")
                  if (!done.ok) toast.error(done.message)
                }}
                className="relative z-10 -mt-1 -me-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-ink-3 hover:bg-hover hover:text-ink focus-ring aria-pressed:text-warn-ink aria-pressed:[&_path]:fill-current [&_svg]:size-4"
              >
                <StarIcon />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export { ParleyLatest, type ParleyLatestAnswer }

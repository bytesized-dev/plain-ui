"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import type { FormArticle } from "@/lib/form-help"
import { ThumbsDownIcon } from "@/components/icons/thumbs-down"
import { ThumbsUpIcon } from "@/components/icons/thumbs-up"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { toast } from "@/components/ui/toast"

/** One help article: the steps, where to do it, and whether it helped. */
function ParleyArticle({ article, onNavigate, onRate, onAsk }: { article: FormArticle; onNavigate?: (href: string) => void; onRate?: (helped: boolean) => SaveAnswer; /** Offered to someone it did not help. */ onAsk?: () => void }) {
  const [said, setSaid] = React.useState<boolean>()
  const [pending, setPending] = React.useState<boolean>()
  const thanks = React.useRef<HTMLParagraphElement>(null)
  const { go } = article

  async function rate(helped: boolean) {
    if (pending !== undefined || !onRate) return
    setPending(helped)
    const done = await attempt(() => onRate(helped), "It was not sent. Try again.")
    setPending(undefined)
    if (!done.ok) return void toast.error(done.message)
    setSaid(helped)
  }
  /* The buttons are gone, so the keyboard goes on from here. */
  React.useEffect(() => {
    if (said !== undefined) thanks.current?.focus()
  }, [said])

  return (
    <article className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <ol className="grid gap-4">
        {article.steps.map((step, n) => (
          <li key={step} className="flex gap-3.5">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-(--tint) text-[13px] font-semibold text-(--tint-ink) tabular-nums">{n + 1}</span>
            <span className="max-w-[60ch] pt-0.5 text-[15.5px] leading-relaxed text-pretty">{step}</span>
          </li>
        ))}
      </ol>
      {article.tip && <ParleyNotice tone="info" title="Good to know">{article.tip}</ParleyNotice>}
      {go && (
        <ParleyButton asChild className="w-fit">
          <a href={go.href} onClick={(event) => followLink(event, go.href, onNavigate)}>{go.label}</a>
        </ParleyButton>
      )}
      {onRate && (
        <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
          {said === undefined ? (
            <>
              <p id="parley-helped" className="font-medium">Did this help?</p>
              <div role="group" aria-labelledby="parley-helped" className="flex gap-2">
                <ParleyButton kind="outline" size="sm" pending={pending === true} onClick={() => void rate(true)}><ThumbsUpIcon />Yes</ParleyButton>
                <ParleyButton kind="outline" size="sm" pending={pending === false} onClick={() => void rate(false)}><ThumbsDownIcon />No</ParleyButton>
              </div>
            </>
          ) : (
            <>
              <p ref={thanks} tabIndex={-1} className="outline-none">{said ? "Thank you. Good to know." : "Thank you. We will write it better."}</p>
              {!said && onAsk && <ParleyButton kind="outline" size="sm" onClick={onAsk}>Write to us</ParleyButton>}
            </>
          )}
        </div>
      )}
    </article>
  )
}

export { ParleyArticle }

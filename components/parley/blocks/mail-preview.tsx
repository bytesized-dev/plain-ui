"use client"

import * as React from "react"

import { mailHtml, type FormReadyMail } from "@/lib/form-mail"
import { cn } from "@/lib/utils"

/** An email the way it arrives: who it is from, the subject, and the same HTML that is sent. */
function ParleyMailPreview({ mail, to, title = "Your email", className }: { mail: FormReadyMail; /** Who gets it, in words, when there is no address yet. */ to?: string; /** Read out in place of the picture of the email. */ title?: string; className?: string }) {
  const frame = React.useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = React.useState(360)
  const html = React.useMemo(() => mailHtml(mail), [mail])
  /* A new `srcDoc` loads the frame again, and Safari can lose the last of several quick ones. So only the first email is loaded, and the next ones are put in its place. While the first still loads there may be no page in it, and `onLoad` shows the newest. */
  const [first] = React.useState(html)
  /* It has no scripts, so the page around it reads how high it is. */
  const measure = React.useCallback(() => {
    const body = frame.current?.contentDocument?.body
    if (body?.firstElementChild) setHeight(Math.ceil(body.firstElementChild.getBoundingClientRect().height))
  }, [])
  const show = React.useCallback(() => {
    frame.current?.contentDocument?.documentElement?.replaceWith(new DOMParser().parseFromString(html, "text/html").documentElement)
    measure()
  }, [html, measure])
  React.useEffect(show, [show])
  React.useEffect(() => {
    const watcher = new ResizeObserver(measure)
    if (frame.current) watcher.observe(frame.current)
    return () => watcher.disconnect()
  }, [measure])

  return (
    <section aria-label={title} className={cn("grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-(--card-radius) border border-line bg-surface", className)}>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-line px-4 py-3.5 text-[13.5px] [&_dd]:wrap-anywhere [&_dt]:text-ink-2">
        <dt>From</dt>
        <dd>{mail.by}</dd>
        <dt>To</dt>
        <dd>{mail.to.join(", ") || to}</dd>
        {mail.replyTo && (
          <>
            <dt>Replies</dt>
            <dd>{mail.replyTo}</dd>
          </>
        )}
        <dt>Subject</dt>
        <dd className="font-medium">{mail.subject}</dd>
      </dl>
      <iframe ref={frame} title={`${title}, as it arrives`} srcDoc={first} sandbox="allow-same-origin" onLoad={show} style={{ height }} inert className="w-full" />
    </section>
  )
}

export { ParleyMailPreview }

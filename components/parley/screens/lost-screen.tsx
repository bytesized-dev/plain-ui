"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { FieldError } from "@/components/ui/field"

const SAYS = {
  missing: { title: "There is no page here", text: "The link is not complete, or the page moved.", art: "art:tiles" },
  closed: { title: "You can't open this", text: "It was deleted, or it is in a space that is not shared with you.", art: "art:tiles" },
}

/** For a link that leads nowhere, and for something that is not shared with this person. It never says which of the two it is, because that alone tells something. */
function ParleyLostScreen({ kind, homeHref, home = "Go to your forms", helpHref, onAsk, onNavigate }: { kind: keyof typeof SAYS; homeHref: string; home?: string; helpHref?: string; /** Asks an admin to let them in. */ onAsk?: () => SaveAnswer; onNavigate?: (href: string) => void }) {
  const [state, setState] = React.useState<"" | "pending" | "asked">("")
  const [error, setError] = React.useState("")
  const { title, text, art } = SAYS[kind]
  const link = (href: string, label: string, first: boolean) => (
    <ParleyButton asChild kind={first ? "solid" : "outline"}>
      <a href={href} onClick={(event) => followLink(event, href, onNavigate)}>{label}</a>
    </ParleyButton>
  )
  async function ask() {
    if (state || !onAsk) return
    setError("")
    setState("pending")
    const done = await attempt(onAsk, "It was not sent. Try again.")
    setState(done.ok ? "asked" : "")
    if (!done.ok) setError(done.message)
  }
  return (
    <main className="grid min-h-0 flex-1 place-content-center justify-items-center gap-3 overflow-y-auto p-6 text-center">
      <div aria-hidden className="mb-3 h-28 w-40 overflow-hidden rounded-[16px]"><ParleyArt src={art} /></div>
      <h1 className="text-[26px] leading-tight font-medium tracking-[-0.02em] text-balance">{title}</h1>
      <p className="max-w-[44ch] text-[15px] text-pretty text-ink-2">{text}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {onAsk && <ParleyButton pending={state === "pending"} aria-disabled={state === "asked" || undefined} onClick={() => void ask()}>{state === "asked" ? "You asked" : "Ask to open it"}</ParleyButton>}
        {link(homeHref, home, !onAsk)}
        {helpHref && link(helpHref, "Help", false)}
      </div>
      <p role="status" className="text-[14px] text-ink-2 empty:hidden">{state === "asked" && "An admin sees it, and lets you in or not."}</p>
      <FieldError>{error}</FieldError>
    </main>
  )
}

export { ParleyLostScreen }

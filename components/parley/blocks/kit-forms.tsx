"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"

type ParleyKitForm = { id: string; name: string; href: string; /** "old": it has the look from before the kit changed. */ state: "same" | "old" | "other"; /** The look it has now, in words. */ look?: string; /** People see an older look until it is published again. */ waiting?: boolean; /** The last change to it did not reach the server. */ unsaved?: boolean }

const many = (n: number) => (n === 1 ? "1 form" : `${n} forms`)

/** Which forms use a kit, which of them are behind, and a way to give it to more. */
function ParleyKitForms({ kit, forms, onUse, onNavigate }: { /** Its name. */ kit: string; forms: ParleyKitForm[]; /** Puts the kit as it is now on these forms. */ onUse: (ids: string[]) => SaveAnswer; onNavigate?: (href: string) => void }) {
  const [picked, setPicked] = React.useState<string[]>([])
  const [pending, setPending] = React.useState<"old" | "more" | "again">()
  const [error, setError] = React.useState("")
  const [said, setSaid] = React.useState("")
  const title = React.useRef<HTMLHeadingElement>(null)
  const ids = React.useId()
  const mine = forms.filter((one) => one.state !== "other")
  const old = mine.filter((one) => one.state === "old")
  const lost = mine.filter((one) => one.unsaved && one.state === "same")
  const others = forms.filter((one) => one.state === "other")
  /* One that got the kit in the meantime is not in the list any more. */
  const chosen = picked.filter((id) => others.some((one) => one.id === id))

  async function use(which: "old" | "more" | "again", list: string[]) {
    if (pending) return
    setPending(which)
    setError("")
    setSaid("")
    const done = await attempt(() => onUse(list), "It was not saved everywhere. Try again.")
    setPending(undefined)
    if (!done.ok) return setError(done.message)
    setPicked([])
    setSaid(`${many(list.length)} changed. Publish to show it to people.`)
    /* The button that was pressed is gone. */
    title.current?.focus()
  }

  const line = (one: ParleyKitForm) => (
    <a href={one.href} onClick={(event) => followLink(event, one.href, onNavigate)} className="min-w-0 rounded-[4px] font-medium wrap-anywhere hover:underline focus-ring">
      {one.name}
    </a>
  )
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <section aria-labelledby={`${ids}-mine`} className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <h2 ref={title} id={`${ids}-mine`} tabIndex={-1} className="text-[16px] font-medium outline-none">{mine.length ? `${many(mine.length)} ${mine.length === 1 ? "uses" : "use"} it` : "No form uses it yet"}</h2>
        {old.length > 0 && (
          <ParleyNotice title={`${many(old.length)} ${old.length === 1 ? "has" : "have"} the look from before`} action={<ParleyButton size="sm" pending={pending === "old"} onClick={() => void use("old", old.map((one) => one.id))}>Give {old.length === 1 ? "it" : "them"} the new look</ParleyButton>}>
            A change to a kit never changes a form by itself.
          </ParleyNotice>
        )}
        {lost.length > 0 && (
          <ParleyNotice tone="warn" title={`${many(lost.length)} ${lost.length === 1 ? "was" : "were"} not saved`} action={<ParleyButton size="sm" kind="outline" pending={pending === "again"} onClick={() => void use("again", lost.map((one) => one.id))}>Try again</ParleyButton>}>
            Check your connection first.
          </ParleyNotice>
        )}
        <p role="status" className="text-ink-2 empty:hidden">{said}</p>
        <FieldError>{error}</FieldError>
        {mine.length > 0 && (
          <ul className="divide-y divide-line rounded-(--card-radius) border border-line bg-surface">
            {mine.map((one) => (
              <li key={one.id} className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5">
                {line(one)}
                <span className="flex flex-wrap gap-1.5">
                  {one.state === "old" ? <ParleyTag tone="warn">Older look</ParleyTag> : one.unsaved ? <ParleyTag tone="danger">Not saved</ParleyTag> : <ParleyTag tone="ok">Up to date</ParleyTag>}
                  {one.waiting && one.state === "same" && <ParleyTag tone="brand">Not published yet</ParleyTag>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {others.length > 0 && (
        <section aria-labelledby={`${ids}-more`} className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <div className="flex min-h-(--control) flex-wrap items-center justify-between gap-3">
            <h2 id={`${ids}-more`} className="text-[16px] font-medium">Use it in more forms</h2>
            {chosen.length > 0 && <ParleyButton pending={pending === "more"} onClick={() => void use("more", chosen)}>Give {many(chosen.length)} this look</ParleyButton>}
          </div>
          <ul className="divide-y divide-line rounded-(--card-radius) border border-line bg-surface">
            {others.map((one) => (
              <li key={one.id}>
                <label className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-hover/50">
                  <Checkbox checked={chosen.includes(one.id)} onCheckedChange={(on) => setPicked(on === true ? [...chosen, one.id] : chosen.filter((id) => id !== one.id))} />
                  <span className="min-w-0 flex-1 font-medium wrap-anywhere">{one.name}</span>
                  <span className="text-[13px] text-ink-2 max-sm:hidden">{one.look}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-ink-2">Their look now is replaced by {kit}. In a form you can undo it.</p>
        </section>
      )}
    </div>
  )
}

export { ParleyKitForms, type ParleyKitForm }

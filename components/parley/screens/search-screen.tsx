"use client"

import * as React from "react"

import type { FormFound } from "@/lib/form-home"
import { ParleyFound } from "@/components/parley/blocks/found"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChoice } from "@/components/parley/ui/chips"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySearch } from "@/components/parley/ui/field"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { Spinner } from "@/components/ui/spinner"

const ALL = "Everything"

/** A page with all that was found, by kind. */
function ParleySearchScreen({ text, onText, found, waiting, failed, onRetry, icons, onNavigate }: { text: string; onText: (text: string) => void; found: FormFound[]; /** The server is still looking. */ waiting?: boolean; /** The server did not answer, so only a part is here. */ failed?: boolean; onRetry: () => void; icons?: Record<string, React.ReactNode>; onNavigate?: (href: string) => void }) {
  const [kind, setKind] = React.useState(ALL)
  const groups = [...new Set(found.map((one) => one.group))]
  /* A kind with nothing in it any more would show an empty page. */
  const shown = groups.includes(kind) ? kind : ALL
  const words = text.trim()
  return (
    <ParleyPage title="Search">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <ParleySearch autoFocus label="Search everything" value={text} onChange={(event) => onText(event.target.value)} />
        {groups.length > 1 && <ParleyChoice label="Show" chips={[ALL, ...groups].map((one) => ({ id: one, label: one }))} value={shown} onValueChange={setKind} />}
        <p role="status" className="flex min-h-5 items-center gap-2 text-[13px] text-ink-2">
          {waiting ? <><Spinner className="size-3.5" />Looking in people and answers</> : words ? `${found.length} found` : ""}
        </p>
        {failed && <ParleyNotice tone="warn" title="People and answers are missing" action={<ParleyButton size="sm" kind="outline" onClick={onRetry}>Try again</ParleyButton>}>We could not look in them.</ParleyNotice>}
        {found.length > 0 ? (
          <ParleyFound found={shown === ALL ? found : found.filter((one) => one.group === shown)} find={words} icons={icons} onNavigate={onNavigate} />
        ) : words ? (
          !waiting && <ParleyEmpty title={`Nothing has “${words}”`}>Try fewer letters, or another word.</ParleyEmpty>
        ) : (
          <ParleyEmpty title="What are you looking for?" art={<ParleyArt src="art:leaves" />}>A form, a question, a person, or something someone said.</ParleyEmpty>
        )}
      </div>
    </ParleyPage>
  )
}

export { ParleySearchScreen }

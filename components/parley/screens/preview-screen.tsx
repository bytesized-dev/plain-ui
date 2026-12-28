"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import type { FormContent } from "@/lib/form-model"
import { inLanguage, languagesOf } from "@/lib/form-translate"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { RotateCcwIcon } from "@/components/icons/rotate-ccw"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleySegment } from "@/components/parley/ui/segment"

/** The draft as people will see it, on a laptop or on a phone. Nothing that is answered here is kept. */
function ParleyPreviewScreen({ content, backHref, onNavigate }: { content: FormContent; backHref: string; onNavigate?: (href: string) => void }) {
  const [size, setSize] = React.useState<"wide" | "phone">("wide")
  const [language, setLanguage] = React.useState(content.language)
  const [round, setRound] = React.useState(0)
  return (
    <main className="flex h-dvh flex-col bg-canvas">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-page px-3 py-2">
        <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)} className="flex h-(--control) items-center gap-2 rounded-[10px] px-3 font-medium text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-4">
          <ArrowLeftIcon />
          Back<span className="max-sm:sr-only"> to the form</span>
        </a>
        <h1 className="sr-only">Preview</h1>
        <p className="truncate text-[13px] text-ink-2">Nothing is kept here</p>
        <div className="flex items-center gap-1.5">
          <ParleyIconButton label="Start over" onClick={() => setRound(round + 1)}>
            <RotateCcwIcon />
          </ParleyIconButton>
          <ParleySegment label="Size of the page" className="max-md:hidden" options={[{ value: "wide", label: "Laptop" }, { value: "phone", label: "Phone" }]} value={size} onValueChange={setSize} />
        </div>
      </div>
      <div className={cn("min-h-0 flex-1", size === "phone" && "md:p-6")}>
        <div className={cn("h-full overflow-hidden", size === "phone" && "md:mx-auto md:max-h-[760px] md:max-w-[390px] md:rounded-[28px] md:border md:border-line-strong")}>
          {content.questions.length ? <ParleyPlayer trial key={round} content={inLanguage(content, language)} languages={languagesOf(content)} onLanguage={setLanguage} focus={round > 0} /> : <p className="grid h-full place-items-center p-6 text-center text-ink-2">There is nothing to see yet. Add a question first.</p>}
        </div>
      </div>
    </main>
  )
}

export { ParleyPreviewScreen }

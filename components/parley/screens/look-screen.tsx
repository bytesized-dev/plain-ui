"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { cn } from "@/lib/utils"
import { ParleyLookEditor, type ParleyLookEditorProps } from "@/components/parley/blocks/look-editor"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleySegment } from "@/components/parley/ui/segment"

/** The looks beside the form itself. The form on this page works, so a colour is judged where it is used. */
function ParleyLookScreen({ className, ...editor }: ParleyLookEditorProps) {
  const { content } = editor
  const root = React.useRef<HTMLDivElement>(null)
  useKeepFocus(root)
  const [size, setSize] = React.useState<"wide" | "phone">("wide")
  return (
    <div ref={root} className={cn("grid min-h-0 flex-1 grid-rows-[minmax(300px,46dvh)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_336px] lg:grid-rows-1 lg:gap-3 lg:p-3", className)}>
      <div className="flex min-h-0 flex-col gap-3 bg-canvas p-3 sm:p-5 lg:rounded-(--card-radius) lg:p-6">
        <ParleySegment label="Size of the page" className="self-center max-lg:hidden" options={[{ value: "wide", label: "Laptop" }, { value: "phone", label: "Phone" }]} value={size} onValueChange={setSize} />
        <section aria-label="Your form" className={cn("mx-auto min-h-0 w-full flex-1 overflow-hidden rounded-(--card-radius) border border-line bg-page", size === "phone" ? "max-w-[390px]" : "max-w-[1040px]")}>
          {content.questions.length ? <ParleyPlayer trial key={content.questions.length} content={content} /> : <p className="grid h-full place-items-center p-6 text-center text-ink-2">Add a question first. Then you see it here in its colours.</p>}
        </section>
      </div>
      <aside aria-label="Look" className="min-h-0 overflow-y-auto border-line p-4 max-lg:border-t max-lg:pb-10 lg:rounded-(--card-radius) lg:bg-canvas">
        <ParleyLookEditor {...editor} />
      </aside>
    </div>
  )
}

export { ParleyLookScreen }

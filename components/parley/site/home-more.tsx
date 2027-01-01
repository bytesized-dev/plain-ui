"use client"

import * as React from "react"

import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleyResults } from "@/components/parley/blocks/results"
import { SiteWindow } from "@/components/parley/site/parts"
import { answersTo, contentOf } from "@/components/parley/site/sample"
import { ParleySegment } from "@/components/parley/ui/segment"

/** The same form with everything on one page, or one question at a time. */
function LongPage() {
  const [way, setWay] = React.useState<"all" | "one">("all")
  const content = React.useMemo(() => {
    const { questions, ...rest } = contentOf("spring")
    return { ...rest, theme: { ...rest.theme, picture: way === "one" ? rest.theme.picture : undefined }, questions: questions.map((one, n) => (way === "one" ? one : /* Nobody has said their name yet when everything is asked at once. */ { ...one, joined: n > 0, title: one.title.replace(/,? ?\{\{[^}]+\}\}/g, "") })) }
  }, [way])
  return (
    <SiteWindow label="A sign-up form" name="Spring class sign-up" bar={<ParleySegment label="Ask" value={way} onValueChange={setWay} options={[{ value: "all", label: "All at once" }, { value: "one", label: "One at a time" }]} />}>
      <div className="h-[700px] [&_[data-scroll]]:overscroll-auto"><ParleyPlayer key={way} content={content} trial /></div>
    </SiteWindow>
  )
}

function Said() {
  const content = React.useMemo(() => contentOf("workshop"), [])
  const answers = React.useMemo(() => answersTo("workshop"), [])
  return (
    <SiteWindow label="The results of a form" name="After the workshop" bar={<span className="text-[15px] text-ink-2">{answers.length} answers</span>}>
      <div tabIndex={0} role="region" aria-label="Results" className="h-[760px] overflow-y-auto p-5 focus-ring-inset md:p-10"><ParleyResults content={content} answers={answers} /></div>
    </SiteWindow>
  )
}

export { LongPage, Said }

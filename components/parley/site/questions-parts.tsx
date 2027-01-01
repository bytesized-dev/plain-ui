"use client"

import * as React from "react"

import { emptyContent, makeQuestion, type FormKind } from "@/lib/form-model"
import { THEMES } from "@/components/parley/app/themes"
import { ParleyPlayer } from "@/components/parley/blocks/player"

const blush = THEMES.find((one) => one.id === "blush")!

/* What each way needs before it can be answered. */
const NAMES = ["Very well", "Well enough", "Not so well"]
function OneKind({ kind, title }: { kind: FormKind; title: string }) {
  const content = React.useMemo(() => {
    const one = makeQuestion(kind, title.trim() || "How was your first week?")
    const options = kind === "picture" ? ["cup", "mugs", "jars", "bottles"].map((name, n) => ({ id: name, label: ["One cup", "Two mugs", "The jars", "The bottles"][n], picture: `/samples/parley/${name}.webp` })) : one.options && NAMES.map((label, n) => ({ id: String(n), label }))
    const rows = one.rows && ["The people", "The work", "The coffee"].map((label, n) => ({ id: String(n), label }))
    return { ...emptyContent(), numbers: false, progress: false, theme: blush, questions: [{ ...one, id: "one", required: false, ...(options && { options }), ...(rows && { rows }) }], endings: [{ id: "done", title: "That is all there is to it", text: "One question, answered.", again: true }] }
  }, [kind, title])
  return <ParleyPlayer key={kind} content={content} trial className="[&_[data-scroll]]:overscroll-auto" />
}

export { OneKind }

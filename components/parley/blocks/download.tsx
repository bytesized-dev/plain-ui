"use client"

import * as React from "react"

import { toCsv, toJson, type FormColumn } from "@/lib/form-answers"
import type { FormAnswer, FormContent } from "@/lib/form-model"
import { saveFile } from "@/lib/product-tools"
import { DownloadIcon } from "@/components/icons/download"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyChoice } from "@/components/parley/ui/chips"
import { ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"

type Kind = "comma" | "semicolon" | "json"
const KINDS: { id: Kind; label: string; hint: string }[] = [
  { id: "comma", label: "Spreadsheet", hint: "CSV with commas" },
  { id: "semicolon", label: "Spreadsheet, Europe", hint: "CSV with semicolons" },
  { id: "json", label: "For a program", hint: "JSON" },
]
const count = (n: number) => n.toLocaleString("en-US")

/** Takes the answers home as a file: which ones, which columns, and for what. */
function ParleyDownload({ open, onOpenChange, name, content, columns, answers, shown }: { open: boolean; onOpenChange: (open: boolean) => void; /** The name of the form. The file is called this too. */ name: string; content: FormContent; columns: FormColumn[]; /** All of them. */ answers: FormAnswer[]; /** The ones that fit the filter. */ shown: FormAnswer[] }) {
  const [kind, setKind] = React.useState<Kind>("comma")
  const [which, setWhich] = React.useState<"shown" | "all">("shown")
  const [every, setEvery] = React.useState(false)
  const narrowed = shown.length < answers.length
  const given = narrowed && which === "all" ? answers : shown

  function save() {
    const parts = columns.map((one) => ({ ...one, on: every || one.on }))
    /* The mark in front tells a spreadsheet that the letters are UTF-8. */
    const file = kind === "json" ? new Blob([toJson(content, given, parts)], { type: "application/json" }) : new Blob(["\ufeff", toCsv(content, given, { columns: parts, between: kind === "comma" ? "," : ";" })], { type: "text/csv;charset=utf-8" })
    saveFile(`${name.replace(/[\\/:*?"<>|]+/g, " ").trim() || "Answers"}.${kind === "json" ? "json" : "csv"}`, file)
    onOpenChange(false)
  }

  return (
    <ParleyDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Download the answers"
      footer={
        <>
          <ParleyButton kind="outline" onClick={() => onOpenChange(false)}>Cancel</ParleyButton>
          <ParleyButton onClick={save}>
            <DownloadIcon />
            Download {count(given.length)}
          </ParleyButton>
        </>
      }
    >
      <div className="grid gap-5">
        <ParleyChoice label="What for" value={kind} onValueChange={(next) => setKind(next as Kind)} chips={KINDS} className="grid" />
        {narrowed && <ParleyChoice label="Which answers" value={which} onValueChange={(next) => setWhich(next as "all")} chips={[{ id: "shown", label: "The ones you see", hint: count(shown.length) }, { id: "all", label: "All of them", hint: count(answers.length) }]} className="grid grid-cols-2" />}
        {columns.some((one) => !one.on) && <ParleySwitchRow label="With the columns that are hidden" checked={every} onCheckedChange={setEvery} />}
      </div>
    </ParleyDialog>
  )
}

export { ParleyDownload }

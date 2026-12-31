"use client"

import * as React from "react"

import { changeKind, copyOfQuestion, issuesIn, makeId, makeQuestion, nameIn, without, type FormContent, type FormKind } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ParleyCanvas } from "@/components/parley/blocks/canvas"
import { ParleyInspector } from "@/components/parley/blocks/inspector"
import { ParleyKindPicker } from "@/components/parley/blocks/kind-picker"
import { ParleyOutline } from "@/components/parley/blocks/outline"
import type { ParleyUpload } from "@/components/parley/blocks/pictures"
import { ParleyPaths } from "@/components/parley/blocks/rules"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleySegment } from "@/components/parley/ui/segment"
import { toast } from "@/components/ui/toast"

type Pane = "parts" | "page" | "settings"

/**
 * Where a form is written: its parts on the left, the open one in the middle as
 * people will see it, and its settings on the right. A phone shows one of the
 * three at a time. Every change goes to `onEdit` with a key, so what belongs to
 * one text can be undone in one step.
 */
function ParleyBuilderScreen({ content, selected: asked, onSelect, onEdit, onUndo, onMap, onUpload, comments, notes, className }: { /** Keeps a picture, and answers its address. */ onUpload?: ParleyUpload; content: FormContent; /** "welcome", or the id of a question or an ending. */ selected?: string; onSelect: (id: string) => void; onEdit: (content: FormContent, key?: string) => void; /** Offered after a delete. */ onUndo?: () => void; /** Shows all paths as a map. */ onMap?: () => void; /** Beside the settings, such as `ParleyComments`. Without it nobody can comment. */ comments?: React.ReactNode; /** How many open comments each part has. */ notes?: Record<string, number>; className?: string }) {
  const { questions, endings } = content
  const ids = [...(content.welcome ? ["welcome"] : []), ...questions.map((one) => one.id), ...endings.map((one) => one.id)]
  const selected = asked && ids.includes(asked) ? asked : (questions[0]?.id ?? "")
  const at = questions.findIndex((one) => one.id === selected)
  const [picking, setPicking] = React.useState<"new" | "change">()
  /* Kept while the dialog closes. */
  const [last, setLast] = React.useState<"new" | "change">("new")
  if (picking && picking !== last) setLast(picking)
  const [paths, setPaths] = React.useState(false)
  const [pane, setPane] = React.useState<Pane>("parts")
  const [beside, setBeside] = React.useState<"settings" | "comments">("settings")
  const [talked, setTalked] = React.useState(false)
  const page = React.useRef<HTMLDivElement>(null)
  const write = React.useRef(false)
  const talk = Object.values(notes ?? {}).reduce((sum, count) => sum + count, 0)
  const issues = issuesIn(content).map((issue) => issue.id)

  /* A new question is ready to be written. */
  React.useEffect(() => {
    if (!write.current) return
    write.current = false
    page.current?.querySelector<HTMLElement>("textarea")?.focus()
  }, [selected])

  function open(id: string) {
    onSelect(id)
    setPane("page")
  }
  function add(kind: FormKind) {
    const question = makeQuestion(kind)
    write.current = true
    onEdit({ ...content, questions: questions.toSpliced(at < 0 ? (selected === "welcome" ? 0 : questions.length) : at + 1, 0, question) })
    open(question.id)
  }
  function remove() {
    const n = ids.indexOf(selected)
    onEdit(selected === "welcome" ? { ...content, welcome: null } : without(content, selected))
    onSelect(ids[n + 1] && questions.some((one) => one.id === ids[n + 1]) ? ids[n + 1] : (ids[n - 1] ?? ids[n + 1] ?? ""))
    toast(selected === "welcome" ? "The welcome is gone" : at >= 0 ? "The question is gone" : "The ending is gone", onUndo && { action: { label: "Undo", onClick: onUndo } })
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="border-b border-line p-2 lg:hidden">
        <ParleySegment label="Show" className="w-full" options={[{ value: "parts", label: "Parts" }, { value: "page", label: "Write" }, { value: "settings", label: "Settings" }]} value={pane} onValueChange={setPane} />
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[272px_minmax(0,1fr)_304px]">
        <div className={cn("min-h-0 overflow-y-auto p-3 max-lg:pb-10 lg:border-e lg:border-line", pane !== "parts" && "max-lg:hidden")}>
          <ParleyOutline
            content={content}
            selected={selected}
            onSelect={open}
            onMove={(id, to) => {
              const from = questions.findIndex((one) => one.id === id)
              onEdit({ ...content, questions: questions.toSpliced(from, 1).toSpliced(to, 0, questions[from]) })
            }}
            onAdd={() => setPicking("new")}
            onWelcome={
              content.welcome
                ? undefined
                : () => {
                    write.current = true
                    onEdit({ ...content, welcome: { title: "", button: "Start" } })
                    open("welcome")
                  }
            }
            onEnding={() => {
              const id = makeId("e")
              write.current = true
              onEdit({ ...content, endings: [...endings, { id, title: "" }] })
              open(id)
            }}
            onPaths={() => setPaths(true)}
            issues={issues}
            notes={notes}
          />
        </div>
        <div ref={page} className={cn("flex min-h-0 flex-col overflow-y-auto bg-canvas p-3 sm:p-6 lg:p-8", pane !== "page" && "max-lg:hidden")}>
          {questions.length === 0 && selected === "" ? (
            <ParleyEmpty title="Your form is empty" art={<ParleyArt src="art:tiles" />} className="m-auto w-full max-w-[560px] bg-surface" action={<ParleyButton onClick={() => setPicking("new")}>Add a question</ParleyButton>}>
              Ask what you can’t guess. Three good questions tell more than ten.
            </ParleyEmpty>
          ) : (
            <ParleyCanvas onUpload={onUpload} content={content} selected={selected} onEdit={onEdit} className="my-auto w-full max-w-[880px] self-center" />
          )}
          {at >= 0 && (
            <div className="flex justify-center gap-2 pt-4 lg:hidden">
              <ParleyButton kind="outline" onClick={() => setPicking("new")}>Add a question after this</ParleyButton>
            </div>
          )}
        </div>
        <aside aria-label={at >= 0 ? `Settings of question ${at + 1}` : "Settings"} className={cn("min-h-0 overflow-y-auto p-4 max-lg:pb-10 lg:border-s lg:border-line", pane !== "settings" && "max-lg:hidden")}>
          {at >= 0 && <p className="mb-3 truncate font-medium lg:hidden">{nameIn(questions[at].title, content) || `Question ${at + 1}`}</p>}
          {comments && <ParleySegment label="Beside the form" className="mb-4 w-full" options={[{ value: "settings", label: "Details" }, { value: "comments", label: talk ? `Comments (${talk})` : "Comments" }]} value={beside} onValueChange={(next) => {
            setBeside(next)
            setTalked(true)
          }} />}
          {/* Once it was open it stays, so what is written there does too. */}
          {comments && talked && <div hidden={beside !== "comments"}>{comments}</div>}
          {comments && beside === "comments" ? null : selected ? (
            <ParleyInspector
              content={content}
              selected={selected}
              onEdit={onEdit}
              onKind={() => setPicking("change")}
              onCopy={() => {
                const copy = copyOfQuestion(questions[at])
                onEdit({ ...content, questions: questions.toSpliced(at + 1, 0, copy) })
                onSelect(copy.id)
              }}
              onDelete={remove}
            />
          ) : (
            <p className="text-ink-2">Add a question, and its settings show here.</p>
          )}
        </aside>
      </div>
      <ParleyKindPicker
        open={!!picking}
        onOpenChange={(next) => !next && setPicking(undefined)}
        title={last === "new" ? "Add a question" : "Change the kind"}
        without={last === "change" && at >= 0 ? [questions[at].kind] : []}
        onPick={(kind) => (last === "new" ? add(kind) : onEdit({ ...content, questions: questions.with(at, changeKind(questions[at], kind)) }))}
      />
      <ParleyPaths open={paths} onOpenChange={setPaths} content={content} onSelect={open} onMap={onMap} />
    </div>
  )
}

export { ParleyBuilderScreen }

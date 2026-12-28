"use client"

import * as React from "react"

import type { SaveAnswer } from "@/lib/block-utils"
import { cellOf, columnsOf, type FormColumn } from "@/lib/form-answers"
import type { FormAnswer, FormContent } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ShieldIcon } from "@/components/icons/shield"
import { StarIcon } from "@/components/icons/star"
import { TagIcon } from "@/components/icons/tag"
import { TrashIcon } from "@/components/icons/trash"
import { UndoIcon } from "@/components/icons/undo"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
const PAGE = 25
type Change = Pick<Partial<FormAnswer>, "starred" | "tags">

/** Every answer in a row, with a column for each question. Rows can be starred, tagged and deleted together. */
function ParleyAnswerTable({ content, answers, columns = columnsOf(content), action, spam = false, onOpen, onChange, onTag, onSpam, onDelete }: { content: FormContent; answers: FormAnswer[]; /** Which columns show, and in what order. */ columns?: FormColumn[]; /** Across from the number of answers. It makes room when rows are picked. */ action?: React.ReactNode; /** These are the ones that are not real. */ spam?: boolean; onOpen: (id: string) => void; onChange: (ids: string[], change: Change) => void; /** Adds one tag to each of them. */ onTag: (ids: string[], tag: string) => SaveAnswer; /** Marks them as not real, or as real after all. */ onSpam?: (ids: string[], spam: boolean) => void; onDelete: (ids: string[]) => SaveAnswer }) {
  const [marked, setMarked] = React.useState<string[]>([])
  const [shown, setShown] = React.useState(PAGE)
  const [asking, setAsking] = React.useState<"tag" | "delete">()
  const parts = columns.filter((one) => one.on)
  /* A row that a filter took away is not marked any more, so nothing is deleted that is out of sight. */
  const byId = new Map(answers.map((answer) => [answer.id, answer]))
  const picked = marked.filter((id) => byId.has(id))
  /* Looked up and not searched for, so picking thousands stays quick. */
  const isPicked = new Set(picked)
  const rows = answers.slice(0, shown)
  const all = picked.length === answers.length && answers.length > 0
  const starred = picked.length > 0 && picked.every((id) => byId.get(id)?.starred)

  return (
    <div className="grid gap-3">
      <div className="flex min-h-(--control) flex-wrap items-center gap-2">
        <p role="status" className="me-auto text-ink-2">
          {picked.length ? `${picked.length.toLocaleString("en-US")} picked` : `${answers.length.toLocaleString("en-US")} ${answers.length === 1 ? "answer" : "answers"}`}
        </p>
        {picked.length === 0 && action}
        {picked.length > 0 && (
          <>
            {!spam && (
              <>
                <ParleyButton kind="outline" onClick={() => onChange(picked, { starred: !starred })}>
                  <StarIcon />
                  {starred ? "Take the star off" : "Star"}
                </ParleyButton>
                <ParleyButton kind="outline" onClick={() => setAsking("tag")}>
                  <TagIcon />
                  Tag
                </ParleyButton>
              </>
            )}
            {onSpam && (
              <ParleyButton kind="outline" onClick={() => onSpam(picked, !spam)}>
                {spam ? <UndoIcon /> : <ShieldIcon />}
                {spam ? "They are real" : "Not real"}
              </ParleyButton>
            )}
            <ParleyButton kind="outline" className="text-danger-ink" onClick={() => setAsking("delete")}>
              <TrashIcon />
              Delete
            </ParleyButton>
          </>
        )}
      </div>
      <Table containerProps={{ tabIndex: 0, role: "region", "aria-label": "Answers", className: "rounded-(--card-radius) border border-line bg-surface" }} className="w-max min-w-full">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 ps-4">
              <Checkbox aria-label="Pick all of them" checked={all ? true : picked.length ? "indeterminate" : false} onCheckedChange={() => setMarked(all ? [] : answers.map((answer) => answer.id))} />
            </TableHead>
            <TableHead className="w-10">
              <span className="sr-only">Star</span>
            </TableHead>
            <TableHead>When</TableHead>
            {parts.map((column) => (
              <TableHead key={column.id} title={column.title} className="max-w-60 truncate">
                {column.title}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((answer) => {
            const date = when.format(new Date(answer.finishedAt ?? answer.startedAt))
            const on = isPicked.has(answer.id)
            return (
              <TableRow key={answer.id} data-state={on ? "selected" : undefined}>
                <TableCell className="ps-4">
                  <Checkbox aria-label={`Pick the answer of ${date}`} checked={on} onCheckedChange={() => setMarked(on ? picked.filter((id) => id !== answer.id) : [...picked, answer.id])} />
                </TableCell>
                <TableCell className="p-0">
                  <button type="button" aria-label={`Star the answer of ${date}`} aria-pressed={!!answer.starred} onClick={() => onChange([answer.id], { starred: !answer.starred })} className="grid size-9 cursor-pointer place-items-center rounded-lg text-ink-3 hover:text-ink focus-ring aria-pressed:text-brand">
                    <StarIcon play="none" className={cn("size-4", answer.starred && "fill-current")} />
                  </button>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <button type="button" onClick={() => onOpen(answer.id)} className="cursor-pointer rounded-[6px] py-1.5 font-medium underline-offset-4 hover:underline focus-ring">
                    {date}
                  </button>
                  {!answer.finishedAt && <ParleyTag className="ms-2">Not finished</ParleyTag>}
                </TableCell>
                {parts.map((column) => (
                  <TableCell key={column.id} className="max-w-60 truncate">
                    {column.id === "tags" ? (
                      <span className="flex gap-1.5">
                        {answer.tags?.map((tag) => (
                          <ParleyTag key={tag}>{tag}</ParleyTag>
                        ))}
                      </span>
                    ) : (
                      cellOf(column, answer)
                    )}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {answers.length > shown && (
        <ParleyButton kind="outline" className="justify-self-center" onClick={() => setShown(shown + PAGE)}>
          Show {Math.min(PAGE, answers.length - shown)} more
        </ParleyButton>
      )}
      <ParleyFormDialog open={asking === "tag"} onOpenChange={(open) => !open && setAsking(undefined)} title="Add a tag" submit="Add" onSubmit={(form) => {
        const tag = String(form.get("tag")).trim()
        return tag ? onTag(picked, tag) : { error: "Write a word or two." }
      }}>
        <ParleyField name="tag" label="Tag" placeholder="Write back" maxLength={30} />
      </ParleyFormDialog>
      <ParleyConfirm
        open={asking === "delete"}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title={picked.length === 1 ? "Delete this answer?" : `Delete ${picked.length.toLocaleString("en-US")} answers?`}
        description="They are gone for good, also from the numbers. What was already sent to other apps stays there."
        action="Delete"
        onConfirm={() => onDelete(picked)}
      />
    </div>
  )
}

export { ParleyAnswerTable }

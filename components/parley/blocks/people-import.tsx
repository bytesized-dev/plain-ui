"use client"

import * as React from "react"

import { isAddress } from "@/lib/form-model"
import { attempt } from "@/lib/block-utils"
import { CONTACT_FIELDS, guessColumns, readPeople, readRows, type FormContactField, type FormContactGroup, type FormPerson } from "@/lib/form-contacts"
import { cn } from "@/lib/utils"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { FileUpIcon } from "@/components/icons/file-up"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"
import { FieldError } from "@/components/ui/field"

const MOST_ROWS = 10_000
const MOST_BYTES = 5_000_000
/** In a select, nothing can't be an empty text. */
const NONE = "none"
const NEW = "new"
const people = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}`
const isFailed = <T,>(answer: T | { error: string }): answer is { error: string } => typeof answer === "object" && answer !== null && "error" in answer

type Result = { added: number; changed: number }

/** Brings people in from a file or a pasted list: what is in it, what each column is, and who came in. */
function ParleyPeopleImport({ fields = [], groups = [], group: startGroup, onAddField, onImport, onDone }: {
  fields?: FormContactField[]
  groups?: FormContactGroup[]
  /** The group they go in, until someone picks another. */
  group?: string
  /** Makes a field for a column that has none yet. Answers its id. Without it that choice is not there. */
  onAddField?: (name: string) => Promise<{ id: string } | { error: string }>
  onImport: (people: FormPerson[], more: { group?: string; over: boolean }) => Promise<Result | { error: string }>
  /** To the list, once they are in it. */
  onDone: (group?: string) => void
}) {
  const [text, setText] = React.useState("")
  const [rows, setRows] = React.useState<string[][]>([])
  const [columns, setColumns] = React.useState<string[]>([])
  const [hasHeads, setHasHeads] = React.useState(true)
  const [group, setGroup] = React.useState(startGroup ?? NONE)
  const [over, setOver] = React.useState(false)
  const [problem, setProblem] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [result, setResult] = React.useState<Result & { bad: { row: number; text: string }[]; twice: number }>()
  /* The title of each step takes the focus, because the button that led to it is gone. */
  const title = React.useRef<HTMLHeadingElement>(null)
  const step = result ? "done" : rows.length ? "match" : "pick"
  const last = React.useRef(step)
  React.useEffect(() => {
    if (last.current !== step) title.current?.focus()
    last.current = step
  }, [step])

  function read(source: string) {
    const found = readRows(source)
    if (!found.length) return setProblem("There is nothing in it. Paste a list, or pick another file.")
    if (found.length > MOST_ROWS) return setProblem(`Bring in at most ${MOST_ROWS.toLocaleString("en-US")} rows at a time. This has ${found.length.toLocaleString("en-US")}.`)
    /* A first row with an address in it is a person, not the names of the columns. */
    setHasHeads(!found[0].some(isAddress))
    setRows(found)
    setColumns(guessColumns(found, fields))
    setProblem("")
  }
  async function pick(files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    if (file.size > MOST_BYTES) return setProblem("This file is larger than 5 MB. Split it, and bring in one part at a time.")
    if (/\.(xlsx?|numbers|ods)$/i.test(file.name)) return setProblem("Save it as CSV in your spreadsheet first, and pick that file.")
    const done = await attempt(() => file.text(), "This file can't be read. Try another one.")
    if (done.ok) read(done.value)
    else setProblem(done.message)
  }

  async function bringIn() {
    if (pending) return
    if (!columns.includes("email")) return setProblem("Say which column has the email addresses.")
    setPending(true)
    setProblem("")
    const done = await attempt(async () => {
      const ids = [...columns]
      for (const [at, id] of columns.entries()) {
        if (id !== NEW) continue
        const made = await onAddField!((hasHeads && rows[0][at]) || `Column ${at + 1}`)
        if (isFailed(made)) return made
        ids[at] = made.id
        /* It is there now, so a second try does not make it again. */
        setColumns([...ids])
      }
      const read = readPeople(rows, ids, hasHeads)
      if (!read.people.length) return { error: "No row has an email address in that column." }
      const answer = await onImport(read.people, { over, ...(group !== NONE && { group }) })
      return isFailed(answer) ? answer : { ...answer, bad: read.bad, twice: read.twice }
    }, "They were not brought in. Try again.")
    setPending(false)
    if (!done.ok) return setProblem(done.message)
    setResult(done.value as Result & { bad: { row: number; text: string }[]; twice: number })
  }
  function again() {
    setRows([])
    setText("")
    setResult(undefined)
    setProblem("")
  }

  const heading = "text-[17px] font-semibold outline-none"
  if (result)
    return (
      <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <span aria-hidden className="text-ok-ink [&_svg]:size-8"><CircleCheckIcon /></span>
        <div className="grid gap-1">
          <h2 ref={title} tabIndex={-1} className={heading}>{people(result.added)} added</h2>
          <p className="text-ink-2">
            {result.changed > 0 ? `${people(result.changed)} ${result.changed === 1 ? "was" : "were"} there already and ${result.changed === 1 ? "is" : "are"} up to date now.` : "Nobody was there already."}
            {result.twice > 0 && ` ${result.twice} ${result.twice === 1 ? "row had" : "rows had"} an address that came twice.`}
          </p>
        </div>
        {result.bad.length > 0 && <Left bad={result.bad} />}
        <div className="flex flex-wrap gap-2">
          <ParleyButton onClick={() => onDone(group === NONE ? undefined : group)}>See them</ParleyButton>
          <ParleyButton kind="outline" onClick={again}>Bring in more</ParleyButton>
        </div>
      </section>
    )

  if (!rows.length)
    return (
      <section className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <div className="grid gap-1">
          <h2 ref={title} tabIndex={-1} className={heading}>Who do you want to add?</h2>
          <p className="text-ink-2">One person in each row, with their email address. The other columns are up to you.</p>
        </div>
        <label
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            void pick(event.dataTransfer.files)
          }}
          className="relative grid cursor-pointer justify-items-center gap-1 rounded-(--card-radius) border border-dashed border-line-strong bg-surface px-4 py-10 text-center hover:bg-hover has-[:focus-visible]:focus-ring"
        >
          <FileUpIcon aria-hidden className="mb-1 size-6 text-ink-2" />
          <span className="font-medium">Pick a CSV file</span>
          <span className="text-[13.5px] text-ink-2 pointer-coarse:hidden">or drop it here</span>
          <input type="file" aria-label="Pick a CSV file" accept=".csv,.tsv,.txt,text/csv,text/plain" className="absolute inset-0 cursor-pointer opacity-0" onChange={(event) => (void pick(event.target.files), (event.target.value = ""))} />
        </label>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            read(text)
          }}
          className="grid grid-cols-[minmax(0,1fr)] gap-4"
        >
          <ParleyTextArea label="Or paste a list" placeholder={"email, name\nada@example.com, Ada Costa"} value={text} error={problem} autoCapitalize="none" spellCheck={false} inputClassName="min-h-32 font-mono text-[13px]" onChange={(event) => (setText(event.target.value), setProblem(""))} />
          <ParleyButton type="submit" className="w-fit">Next</ParleyButton>
        </form>
      </section>
    )

  const width = Math.max(...rows.slice(0, 50).map((row) => row.length))
  const found = readPeople(rows, columns, hasHeads)
  const samples = rows.slice(hasHeads ? 1 : 0, 4)
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="grid gap-1">
        <h2 ref={title} tabIndex={-1} className={heading}>What is in each column?</h2>
        <p className="text-ink-2">We made a guess. Change what is not right.</p>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {Array.from({ length: width }, (_, at) => {
          const name = (hasHeads && rows[0][at]) || `Column ${at + 1}`
          const mine = columns[at] ?? ""
          const taken = new Set(columns.filter((_, other) => other !== at))
          return (
            <li key={at} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-medium">{name}</p>
                <p className="truncate text-[13px] text-ink-2">{samples.map((row) => row[at]).filter(Boolean).join(", ") || "Empty"}</p>
              </div>
              <ParleySelect
                label={`What ${name} is`}
                value={mine || NONE}
                onValueChange={(next) => {
                  setColumns(Array.from({ length: width }, (_, n) => (n === at ? (next === NONE ? "" : next) : (columns[n] ?? ""))))
                  setProblem("")
                }}
                options={[
                  { value: NONE, label: "Leave it out" },
                  ...[...CONTACT_FIELDS, ...fields].filter((one) => !taken.has(one.id)).map((one) => ({ value: one.id, label: one.name })),
                  ...(onAddField ? [{ value: NEW, label: "Make a new field for it" }] : []),
                ]}
                className={cn("w-56", !mine && "text-ink-2")}
              />
            </li>
          )
        })}
      </ul>
      <div className="divide-y divide-line border-b border-line">
        <ParleySwitchRow label="The first row has the names of the columns" checked={hasHeads} onCheckedChange={setHasHeads} />
        <ParleySwitchRow label="What is in the file wins" hint="For people you have already. Off: only what is empty gets filled in." checked={over} onCheckedChange={setOver} />
      </div>
      {groups.length > 0 && <ParleySelect show label="Put them in a group" options={[{ value: NONE, label: "No group" }, ...groups.map((one) => ({ value: one.id, label: one.name }))]} value={group} onValueChange={setGroup} />}
      {columns.includes("email") && found.bad.length > 0 && <Left bad={found.bad} />}
      <FieldError>{problem}</FieldError>
      <div className="flex flex-wrap items-center gap-2">
        <ParleyButton pending={pending} onClick={() => void bringIn()}>{found.people.length ? `Add ${people(found.people.length)}` : "Add them"}</ParleyButton>
        <ParleyButton kind="outline" onClick={() => !pending && again()}>Back</ParleyButton>
      </div>
    </section>
  )
}

/** The rows that have no address, so someone can put them right in the file. */
function Left({ bad }: { bad: { row: number; text: string }[] }) {
  return (
    <ParleyNotice tone="warn" title={`${bad.length.toLocaleString("en-US")} ${bad.length === 1 ? "row has" : "rows have"} no email address and ${bad.length === 1 ? "is" : "are"} left out`}>
      {bad.slice(0, 3).map(({ row, text }) => (
        <span key={row} className="block truncate">Row {row}: {text}</span>
      ))}
      {bad.length > 3 && <span className="block">And {(bad.length - 3).toLocaleString("en-US")} more.</span>}
    </ParleyNotice>
  )
}

export { ParleyPeopleImport }

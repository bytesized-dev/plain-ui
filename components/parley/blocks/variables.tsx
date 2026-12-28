"use client"

import * as React from "react"

import { changeVariable, HIDDEN, makeId, without, type FormContent, type FormVariable } from "@/lib/form-model"
import { PlusIcon } from "@/components/icons/plus"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"
import { CopyButton } from "@/components/ui/copy-button"

/** How many rules, steps and texts use a variable or a value from the link. */
function usesOf(content: FormContent, id: string) {
  const said = `{{${id.startsWith(HIDDEN) ? id.slice(HIDDEN.length) : id}}}`
  const texts = [content.welcome, ...content.questions, ...content.endings].filter((one) => one && `${one.title} ${one.text ?? ""}`.includes(said)).length
  const rules = content.questions.flatMap((one) => [...(one.rules ?? []), ...(one.acts ?? [])]).filter((one) => one.tests.some((test) => test.about === id) || ("about" in one && (one.about === id || one.value.includes(said)))).length
  return texts + rules
}
const sayUses = (n: number) => (n ? `Used in ${n} ${n === 1 ? "place" : "places"}` : "Not used yet")
const taken = (content: FormContent, name: string, id?: string) => ["points", "score", ...(id ? [] : content.questions.map((one) => one.id)), ...(content.variables ?? []).filter((one) => one.id !== id).map((one) => one.name), ...(id ? content.hidden : [])].some((one) => one.trim().toLowerCase() === name.trim().toLowerCase())

/** Numbers and texts that the answers change, such as a price that adds up. */
function ParleyVariables({ content, onEdit }: { content: FormContent; onEdit: (content: FormContent, key?: string) => void }) {
  const variables = content.variables ?? []
  const [asking, setAsking] = React.useState<FormVariable>()
  const list = React.useRef<HTMLUListElement>(null)
  const added = React.useRef(false)
  React.useEffect(() => {
    if (added.current) list.current?.querySelector<HTMLInputElement>("li:last-child input")?.focus()
    added.current = false
  }, [variables.length])
  const edit = (id: string, change: Partial<FormVariable>, key?: string) => onEdit({ ...content, variables: variables.map((one) => (one.id === id ? { ...one, ...change } : one)) }, key && `${id}-${key}`)
  const remove = (one: FormVariable) => onEdit(without(content, one.id))

  return (
    <div className="grid gap-4">
      {variables.length === 0 && <p className="rounded-[14px] bg-fill p-4 text-ink-2">A variable is a number or a text that the answers change. Let a price add up, or count something the points don’t.</p>}
      <ul ref={list} className="grid gap-3">
        {variables.map((one, n) => (
          <li key={one.id} aria-label={one.name || `Variable ${n + 1}`} className="grid items-start gap-3 rounded-(--card-radius) border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_120px_140px_auto]">
            <ParleyField label="Name" maxLength={30} value={one.name} error={!one.name.trim() ? "Give it a name." : taken(content, one.name, one.id) ? "Something else has this name." : undefined} hint={sayUses(usesOf(content, one.id))} onChange={(event) => edit(one.id, { name: event.target.value.replace(/[[\]{}]/g, "") }, "name")} />
            <ParleySelect show label="It is" value={one.kind} onValueChange={(kind) => onEdit(changeVariable(content, one.id, kind as FormVariable["kind"]))} options={[{ value: "number", label: "A number" }, { value: "text", label: "A text" }]} />
            <ParleyField label="Starts at" inputMode={one.kind === "number" ? "decimal" : undefined} maxLength={200} value={one.start} onChange={(event) => edit(one.id, { start: one.kind === "number" ? event.target.value.replace(/[^\d.,-]/g, "") : event.target.value }, "start")} />
            <ParleyIconButton label={`Delete ${one.name || "this variable"}`} className="sm:mt-[26px]" onClick={() => (usesOf(content, one.id) ? setAsking(one) : remove(one))}>
              <TrashIcon />
            </ParleyIconButton>
          </li>
        ))}
      </ul>
      <ParleyButton
        kind="outline"
        className="w-fit"
        onClick={() => {
          added.current = true
          onEdit({ ...content, variables: [...variables, { id: makeId("v"), name: variables.length ? "" : "price", kind: "number", start: "0" }] })
        }}
      >
        <PlusIcon />
        Add a variable
      </ParleyButton>
      {variables.length > 0 && <p className="text-[13px] leading-snug text-ink-2">Open a question on the map to change a variable after it. Write its name in square brackets in a title or a text to show it, such as [{variables[0].name || "price"}].</p>}
      <ParleyConfirm open={!!asking} onOpenChange={(open) => !open && setAsking(undefined)} title={`Delete ${asking?.name || "this variable"}?`} description="The rules, steps and texts that use it lose it too." action="Delete" onConfirm={() => asking && remove(asking)} />
    </div>
  )
}

/** Values that come with the link, such as where someone came from. */
function ParleyLinkValues({ content, link, onEdit }: { content: FormContent; /** The link of the form, for the example. */ link: string; onEdit: (content: FormContent) => void }) {
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState("")
  const [asking, setAsking] = React.useState("")
  const field = React.useRef<HTMLFormElement>(null)
  const example = `${link}?${content.hidden.map((one) => `${encodeURIComponent(one)}=`).join("...&")}...`

  function add(event: React.FormEvent) {
    event.preventDefault()
    const next = name.trim().toLowerCase().replace(/\s+/g, "_")
    const wrong = !/^[a-z][a-z0-9_-]*$/.test(next) ? "Use letters and numbers, and start with a letter." : content.hidden.includes(next) || taken(content, next) ? "Something else has this name." : ""
    setError(wrong)
    if (wrong) return field.current?.querySelector("input")?.focus()
    onEdit({ ...content, hidden: [...content.hidden, next] })
    setName("")
  }

  return (
    <div className="grid gap-5">
      <form ref={field} onSubmit={add} noValidate className="flex items-start gap-2">
        <ParleyField label="Name of the value" maxLength={30} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="Such as source or name" value={name} error={error} onChange={(event) => (setName(event.target.value), setError(""))} className="max-w-80 flex-1" />
        <ParleyButton type="submit" className="mt-[26px]">Add</ParleyButton>
      </form>
      {content.hidden.length === 0 ? (
        <p className="rounded-[14px] bg-fill p-4 text-ink-2">Put something you know into the link, such as a name or the newsletter it is in. It is saved with the answer, and a rule can look at it.</p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-(--card-radius) border border-line bg-surface">
            {content.hidden.map((one) => (
              <li key={one} className="flex items-center gap-3 p-2 ps-4">
                <span className="min-w-0 flex-1 font-medium wrap-anywhere">{one}</span>
                <span className="text-[13px] text-ink-2">{sayUses(usesOf(content, HIDDEN + one))}</span>
                <ParleyIconButton label={`Delete ${one}`} onClick={() => (usesOf(content, HIDDEN + one) ? setAsking(one) : onEdit(without(content, HIDDEN + one)))}>
                  <TrashIcon />
                </ParleyIconButton>
              </li>
            ))}
          </ul>
          <div className="grid gap-2">
            <h3 className="font-medium">The link with them</h3>
            <div className="flex items-center gap-2 rounded-[12px] bg-fill p-2 ps-3">
              <code className="min-w-0 flex-1 text-[13px] wrap-anywhere">{example}</code>
              <CopyButton value={example} label="Copy the link" />
            </div>
            <p className="text-[13px] text-ink-2">Write the value in place of the dots. Anyone can read and change a link, so put nothing secret in it.</p>
          </div>
        </>
      )}
      <ParleyConfirm open={!!asking} onOpenChange={(open) => !open && setAsking("")} title={`Delete ${asking}?`} description="The rules, steps and texts that use it lose it too." action="Delete" onConfirm={() => onEdit(without(content, HIDDEN + asking))} />
    </div>
  )
}

export { ParleyLinkValues, ParleyVariables }

"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { callName, type FormContact, type FormContactGroup } from "@/lib/form-contacts"
import { SendIcon } from "@/components/icons/send"
import { TrashIcon } from "@/components/icons/trash"
import { UsersIcon } from "@/components/icons/users"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })
const PAGE = 25
const count = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}`

/** People in rows, to open one or to do something with many. */
function ParleyPeopleTable({ people, groups = [], group, hrefOf, action, onNavigate, onSend, onGroup, onDelete }: {
  people: FormContact[]
  groups?: FormContactGroup[]
  /** The group that is open, so people can be taken out of it. */
  group?: string
  hrefOf: (id: string) => string
  /** Across from the number of people. It makes room when rows are picked. */
  action?: React.ReactNode
  onNavigate?: (href: string) => void
  /** Sends a form to them. */
  onSend?: (ids: string[]) => void
  onGroup: (ids: string[], group: string, on: boolean) => SaveAnswer
  onDelete: (ids: string[]) => SaveAnswer
}) {
  const [marked, setMarked] = React.useState<string[]>([])
  const [shown, setShown] = React.useState(PAGE)
  const [asking, setAsking] = React.useState(false)
  /* Kept while the dialog closes, so its words do not change on the way out. */
  const [asked, setAsked] = React.useState<string[]>([])
  const [moving, setMoving] = React.useState(false)
  /* Someone a filter took away is not picked any more, so nobody is deleted out of sight. */
  const here = new Set(people.map((one) => one.id))
  const picked = marked.filter((id) => here.has(id))
  const isPicked = new Set(picked)
  const all = picked.length === people.length && people.length > 0
  const nameOf = new Map(groups.map((one) => [one.id, one.name]))
  async function move(to: string, on: boolean) {
    if (moving) return
    setMoving(true)
    const done = await attempt(() => onGroup(picked, to, on), "It was not saved. Try again.")
    setMoving(false)
    if (!done.ok) toast.error(done.message)
  }
  const open = groups.find((one) => one.id === group)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex min-h-(--control) flex-wrap items-center gap-2">
        <p role="status" className="me-auto text-ink-2">{picked.length ? `${picked.length.toLocaleString("en-US")} picked` : count(people.length)}</p>
        {picked.length === 0 && action}
        {picked.length > 0 && (
          <>
            {onSend && (
              <ParleyButton kind="outline" onClick={() => onSend(picked)}>
                <SendIcon />
                Send a form
              </ParleyButton>
            )}
            {groups.some((one) => one.id !== group) && (
              <ParleyMenu>
                <ParleyMenuTrigger asChild>
                  <ParleyButton kind="outline" pending={moving}>
                    <UsersIcon />
                    Add to a group
                  </ParleyButton>
                </ParleyMenuTrigger>
                <ParleyMenuContent align="end">
                  {groups.filter((one) => one.id !== group).map((one) => (
                    <ParleyMenuItem key={one.id} onSelect={() => void move(one.id, true)}>{one.name}</ParleyMenuItem>
                  ))}
                </ParleyMenuContent>
              </ParleyMenu>
            )}
            {open && <ParleyButton kind="outline" pending={moving} onClick={() => void move(open.id, false)}>Take out of {open.name}</ParleyButton>}
            <ParleyButton kind="outline" className="text-danger-ink" onClick={() => (setAsked(picked), setAsking(true))}>
              <TrashIcon />
              Delete
            </ParleyButton>
          </>
        )}
      </div>
      <Table containerProps={{ tabIndex: 0, role: "region", "aria-label": "People", className: "rounded-(--card-radius) border border-line bg-surface" }} className="w-max min-w-full">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 ps-4">
              <Checkbox aria-label="Pick all of them" checked={all ? true : picked.length ? "indeterminate" : false} onCheckedChange={() => setMarked(all ? [] : people.map((one) => one.id))} />
            </TableHead>
            <TableHead>Person</TableHead>
            <TableHead>Groups</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Last answer</TableHead>
            <TableHead>Added</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.slice(0, shown).map((one) => {
            const on = isPicked.has(one.id)
            const href = hrefOf(one.id)
            return (
              <TableRow key={one.id} data-state={on ? "selected" : undefined}>
                <TableCell className="ps-4">
                  <Checkbox aria-label={`Pick ${callName(one)}`} checked={on} onCheckedChange={() => setMarked(on ? picked.filter((id) => id !== one.id) : [...picked, one.id])} />
                </TableCell>
                <TableCell className="py-2">
                  <a href={href} onClick={(event) => followLink(event, href, onNavigate)} className="group flex max-w-72 min-w-0 items-center gap-3 rounded-[8px] focus-ring">
                    <ParleyAvatar name={callName(one)} size="sm" />
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate font-medium underline-offset-4 group-hover:underline">{callName(one)}</span>
                      {one.name && <span className="block truncate text-[13px] text-ink-2">{one.email}</span>}
                    </span>
                  </a>
                </TableCell>
                <TableCell>
                  <span className="flex gap-1.5">
                    {one.groups.map((id) => nameOf.has(id) && <ParleyTag key={id}>{nameOf.get(id)}</ParleyTag>)}
                    {one.quiet && <ParleyTag tone="warn">No emails</ParleyTag>}
                  </span>
                </TableCell>
                <TableCell className="max-w-48 truncate">{one.company}</TableCell>
                <TableCell className="whitespace-nowrap text-ink-2 tabular-nums">{one.lastAt && day.format(new Date(one.lastAt))}</TableCell>
                <TableCell className="whitespace-nowrap text-ink-2 tabular-nums">{day.format(new Date(one.addedAt))}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {people.length > shown && (
        <ParleyButton kind="outline" className="justify-self-center" onClick={() => setShown(shown + PAGE)}>
          Show {Math.min(PAGE, people.length - shown)} more
        </ParleyButton>
      )}
      <ParleyConfirm
        open={asking}
        onOpenChange={setAsking}
        title={asked.length === 1 ? "Delete this person?" : `Delete ${count(asked.length)}?`}
        description="They leave your contacts and every group. What they answered stays in the forms."
        action="Delete"
        onConfirm={() => onDelete(asked)}
      />
    </div>
  )
}

export { ParleyPeopleTable }

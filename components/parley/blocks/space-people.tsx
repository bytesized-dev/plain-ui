"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { useFollowed, useLatest } from "@/lib/block-hooks"
import { accessTo, type FormAccess, type FormSpacePerson } from "@/lib/form-team"
import type { ParleyMember } from "@/components/parley/blocks/members"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyChoice } from "@/components/parley/ui/chips"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyTag } from "@/components/parley/ui/tag"
import { FieldError } from "@/components/ui/field"

const NONE = "none"
const ALWAYS = { owner: "Owner, sees every space", admin: "Admin, sees every space" }

/** Who sees the forms of a space: everyone, or the people you pick. */
function ParleySpacePeople({ members, people, you, onSave }: { members: ParleyMember[]; /** Without it everyone sees the space. */ people?: FormSpacePerson[]; you?: string; /** Leave it out for someone who may only look. */ onSave?: (people: FormSpacePerson[] | undefined) => SaveAnswer }) {
  const [saving, setSaving] = React.useState(0)
  /* Shows at once, and goes back when it was not saved. */
  const [shown, setShown] = useFollowed(people, saving > 0)
  /* What the server has, also when another change was made meanwhile. */
  const saved = useLatest(() => people)
  const [error, setError] = React.useState("")
  async function save(next: FormSpacePerson[] | undefined) {
    setShown(next)
    setError("")
    setSaving((n) => n + 1)
    const done = await attempt(() => onSave!(next), "It was not saved. Try again.")
    setSaving((n) => n - 1)
    if (done.ok) return
    setShown(saved())
    setError(done.message)
  }
  const free = members.filter((one) => one.role !== "owner" && one.role !== "admin")
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {onSave ? (
        <ParleyChoice
          label="Who sees it"
          value={shown ? "some" : "all"}
          /* Everyone who sees it now stays, so nobody is locked out by the press. */
          onValueChange={(next) => (next === "some") !== !!shown && void save(next === "all" ? undefined : free.map((one) => ({ id: one.id, access: one.role === "viewer" ? "look" : "edit" })))}
          chips={[{ id: "all", label: "Everyone", hint: "Also who joins later" }, { id: "some", label: "Only some people", hint: "The ones you pick here" }]}
          className="grid sm:grid-cols-2"
        />
      ) : (
        <p className="text-ink-2">{shown ? "Only some people see this space." : "Everyone in the workspace sees this space."}</p>
      )}
      <FieldError>{error}</FieldError>
      <ul aria-label="People" className="divide-y divide-line border-y border-line">
        {members.map((one) => {
          const name = one.name || one.email
          const access = accessTo(shown, one)
          const fixed = one.role === "owner" || one.role === "admin"
          return (
            <li key={one.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-0.5 py-3">
              <ParleyAvatar name={name} />
              <span className="min-w-0 flex-1 basis-24 leading-snug">
                <span className="flex items-center gap-2 font-medium">
                  <span className="truncate">{name}</span>
                  {one.id === you && <ParleyTag tone="brand">You</ParleyTag>}
                  {one.invited && <ParleyTag>Invited</ParleyTag>}
                </span>
                {one.name && <span className="block truncate text-[13.5px] text-ink-2">{one.email}</span>}
              </span>
              {fixed ? (
                <span className="text-[13.5px] text-ink-2">{ALWAYS[one.role as "owner" | "admin"]}</span>
              ) : !shown || !onSave ? (
                <span className="text-ink-2">{access === "edit" ? "Can change" : access ? "Can look" : "Can't see"}</span>
              ) : (
                <ParleySelect
                  label={`What ${name} can do`}
                  className="w-36"
                  value={access ?? NONE}
                  options={[...(one.role === "viewer" ? [] : [{ value: "edit", label: "Can change" }]), { value: "look", label: "Can look" }, { value: NONE, label: "Can't see" }]}
                  onValueChange={(next) => void save([...shown.filter((person) => person.id !== one.id), ...(next === NONE ? [] : [{ id: one.id, access: next as FormAccess }])])}
                />
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export { ParleySpacePeople }

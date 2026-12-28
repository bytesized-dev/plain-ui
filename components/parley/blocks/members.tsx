"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { UserPlusIcon } from "@/components/icons/user-plus"
import { XIcon } from "@/components/icons/x"
import { ParleySettingGroup, ParleySettingRow } from "@/components/parley/blocks/settings"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleyTextArea } from "@/components/parley/ui/field"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyTag } from "@/components/parley/ui/tag"
import { toast } from "@/components/ui/toast"

type ParleyRole = "owner" | "admin" | "member" | "viewer"
type ParleyMember = { id: string; name: string; email: string; role: ParleyRole; /** They have not answered the invite yet. */ invited?: boolean }

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
]
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/

/** Who is in the workspace. The owner can't be changed here, and neither can you. */
function ParleyMembers({
  members = [],
  you,
  seats,
  onInvite,
  onRole,
  onRemove,
  onCopyLink,
}: {
  members?: ParleyMember[]
  /** Your own id. */
  you?: string
  /** How many people the plan has room for. */
  seats?: number
  onInvite?: (emails: string[], role: ParleyRole) => SaveAnswer
  onRole?: (id: string, role: ParleyRole) => SaveAnswer
  onRemove?: (id: string) => SaveAnswer
  /** Answers the link of an invite, for when the email did not arrive. */
  onCopyLink?: (id: string) => Promise<{ href: string } | { error: string }>
}) {
  const [inviting, setInviting] = React.useState(false)
  const [removing, setRemoving] = React.useState<ParleyMember>()
  /* Kept while the dialog closes, so its words do not change on the way out. */
  const [asked, setAsked] = React.useState<ParleyMember>()
  const free = seats === undefined ? Infinity : Math.max(0, seats - members.length)

  return (
    <>
      <ParleySettingGroup
        title={seats === undefined ? `${members.length} in the workspace` : `${members.length} of ${seats} seats used`}
        action={onInvite && <ParleyButton type="button" onClick={() => setInviting(true)}><UserPlusIcon />Invite people</ParleyButton>}
      >
        {members.map((member) => {
          const fixed = member.role === "owner" || member.id === you
          return (
            <div key={member.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-0.5 py-3">
              <ParleyAvatar name={member.name || member.email} />
              <div className="min-w-0 flex-1 basis-28 leading-snug">
                <p className="flex items-center gap-2 font-medium">
                  <span className="truncate">{member.name || member.email}</span>
                  {member.id === you && <ParleyTag tone="brand">You</ParleyTag>}
                  {member.invited && <ParleyTag>Invited</ParleyTag>}
                </p>
                {member.name && <p className="truncate text-[13.5px] text-ink-2">{member.email}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {member.invited && onCopyLink && (
                  <ParleyButton
                    kind="quiet"
                    size="sm"
                    aria-label={`Copy the invite link of ${member.name || member.email}`}
                    onClick={async () => {
                      const done = await attempt(async () => {
                        const answer = onCopyLink(member.id)
                        /* Safari only copies within the press, so it gets the link as a promise. */
                        const text = answer.then((got) => ("error" in got ? Promise.reject(new Error(got.error)) : got.href))
                        const copied = typeof ClipboardItem === "undefined" ? text.then((href) => navigator.clipboard.writeText(href)) : navigator.clipboard.write([new ClipboardItem({ "text/plain": text.then((href) => new Blob([href], { type: "text/plain" })) })])
                        const problem = await copied.then(() => undefined, (error: unknown) => error)
                        const got = await answer
                        if ("error" in got) return got
                        if (problem) throw problem
                      }, "The link was not copied. Try again.")
                      if (done.ok) toast.success("The link is copied")
                      else toast.error(done.message)
                    }}
                  >
                    Copy link
                  </ParleyButton>
                )}
                {fixed || !onRole ? (
                  <span className="px-3 text-ink-2 capitalize">{member.role}</span>
                ) : (
                  <ParleySelect
                    label={`Role of ${member.name || member.email}`}
                    options={ROLES}
                    value={member.role}
                    onValueChange={async (role) => {
                      const done = await attempt(() => onRole(member.id, role as ParleyRole), "The role was not changed. Try again.")
                      if (!done.ok) toast.error(done.message)
                    }}
                    className="min-w-28"
                  />
                )}
                {onRemove && (
                  <ParleyIconButton
                    label={`Remove ${member.name || member.email}`}
                    disabled={fixed}
                    onClick={() => {
                      setAsked(member)
                      setRemoving(member)
                    }}
                    className="disabled:opacity-0"
                  >
                    <XIcon />
                  </ParleyIconButton>
                )}
              </div>
            </div>
          )
        })}
        {members.length === 0 && <ParleySettingRow title="Nobody is here yet" hint="Invite someone to work together." />}
      </ParleySettingGroup>
      {onInvite && <Invite open={inviting} onOpenChange={setInviting} taken={members.map((m) => m.email.toLowerCase())} free={free} onInvite={onInvite} />}
      {onRemove && asked && (
        <ParleyConfirm
          open={!!removing}
          onOpenChange={(open) => !open && setRemoving(undefined)}
          title={`Remove ${asked.name || asked.email}?`}
          description="They lose access at once. The forms they made stay."
          action="Remove"
          onConfirm={() => onRemove(asked.id)}
        />
      )}
    </>
  )
}

function Invite({ open, onOpenChange, taken, free, onInvite }: { open: boolean; onOpenChange: (open: boolean) => void; taken: string[]; free: number; onInvite: (emails: string[], role: ParleyRole) => SaveAnswer }) {
  const [text, setText] = React.useState("")
  const [role, setRole] = React.useState<ParleyRole>("member")
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const form = React.useId()
  const roleId = React.useId()

  async function send(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    const emails = [...new Set(text.toLowerCase().split(/[\s,;]+/).filter(Boolean))]
    const bad = emails.find((email) => !EMAIL.test(email))
    const here = emails.find((email) => taken.includes(email))
    if (emails.length === 0) return setError("Write at least one email address.")
    if (bad) return setError(`“${bad}” is not an email address.`)
    if (here) return setError(`${here} is already here.`)
    if (emails.length > free) return setError(free === 0 ? "All seats are taken. Remove someone first, or add seats in Plan and billing." : `There ${free === 1 ? "is 1 seat" : `are ${free} seats`} left, and you wrote ${emails.length} addresses.`)
    setPending(true)
    setError("")
    const done = await attempt(() => onInvite(emails, role), "The invites were not sent. Try again.")
    setPending(false)
    if (!done.ok) return setError(done.message)
    setText("")
    onOpenChange(false)
    toast.success(emails.length === 1 ? `Invite sent to ${emails[0]}` : `${emails.length} invites sent`)
  }

  return (
    <ParleyDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Invite people"
      description="They get an email with a link to join."
      footer={
        <>
          <ParleyButton type="button" kind="outline" onClick={() => onOpenChange(false)}>Cancel</ParleyButton>
          <ParleyButton type="submit" form={form} pending={pending}>Send invites</ParleyButton>
        </>
      }
    >
      <form id={form} onSubmit={send} noValidate className="grid gap-4">
        <ParleyTextArea
          label="Email addresses"
          hint="Put a comma or a new line between them."
          error={error}
          value={text}
          inputMode="email"
          autoCapitalize="none"
          onChange={(event) => {
            setText(event.target.value)
            setError("")
          }}
        />
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={roleId} className="text-[14px] font-medium">Role</label>
          <ParleySelect id={roleId} options={ROLES} value={role} onValueChange={(next) => setRole(next as ParleyRole)} />
        </div>
      </form>
    </ParleyDialog>
  )
}

export { ParleyMembers, type ParleyMember, type ParleyRole }

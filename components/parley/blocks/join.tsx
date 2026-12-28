"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import type { ParleyRole } from "@/components/parley/blocks/members"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyField } from "@/components/parley/ui/field"
import { FieldError } from "@/components/ui/field"

type ParleyInvite = { workspace: string; /** Who sent it. */ by: string; role: ParleyRole; /** Who it is for. */ email: string; /** They have an account, so a password is not asked for. */ known?: boolean }

const MAY: Record<ParleyRole, string> = { owner: "You can do everything.", admin: "You can make forms, invite people and change the plan.", member: "You can make forms and read answers.", viewer: "You can read forms and answers, and change nothing." }

/** Says yes to an invite, with a name and a password for who is new. */
function ParleyJoin({ invite, you, onJoin, onDecline, onSignOut }: { invite: ParleyInvite; /** The address of who is signed in now. */ you?: string; onJoin: (who: { name: string; password: string }) => SaveAnswer; onDecline: () => SaveAnswer; onSignOut: () => SaveAnswer }) {
  const [pending, setPending] = React.useState("")
  const [error, setError] = React.useState("")
  const [wrong, setWrong] = React.useState<{ name?: string; password?: string }>({})
  const other = !!you && you.toLowerCase() !== invite.email.toLowerCase()
  const asks = !invite.known && !you

  async function run(what: string, call: () => SaveAnswer) {
    if (pending) return
    setPending(what)
    setError("")
    const done = await attempt(call, "It did not work. Try again.")
    /* Once it worked, the next page is on its way. */
    if (done.ok && what !== "out") return
    setPending("")
    if (!done.ok) setError(done.message)
  }
  function join(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const [name, password] = [String(data.get("name") ?? "").trim(), String(data.get("password") ?? "")]
    const found = asks ? { ...(!name && { name: "Write your name." }), ...(password.length < 8 && { password: "Use 8 characters or more." }) } : {}
    setWrong(found)
    const [first] = Object.keys(found)
    if (first) return form.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus()
    void run("join", () => onJoin({ name, password }))
  }
  return (
    <div className="grid w-full max-w-[400px] grid-cols-[minmax(0,1fr)] gap-6">
      <div className="grid justify-items-center gap-3 text-center">
        <ParleyAvatar name={invite.workspace} size="lg" className="rounded-[16px]" />
        <h1 className="text-[26px] leading-tight font-medium tracking-[-0.02em] text-balance wrap-anywhere">Join {invite.workspace}</h1>
        <p className="text-[15px] text-ink-2">
          {invite.by} invites you as {invite.role === "admin" || invite.role === "owner" ? "an" : "a"} {invite.role}. {MAY[invite.role]}
        </p>
      </div>
      {other ? (
        <div className="grid gap-4">
          <p className="rounded-[14px] bg-fill p-4 text-center wrap-anywhere">
            This invite is for <strong className="font-medium">{invite.email}</strong>, and you are signed in as <strong className="font-medium">{you}</strong>.
          </p>
          <FieldError>{error}</FieldError>
          <ParleyButton size="lg" pending={pending === "out"} onClick={() => void run("out", onSignOut)}>Sign out and go on</ParleyButton>
        </div>
      ) : (
        <form noValidate onSubmit={join} className="grid gap-4">
          <ParleyField label="Email" value={invite.email} readOnly autoComplete="username" />
          {asks && (
            <>
              <ParleyField label="Your name" name="name" autoComplete="name" maxLength={80} error={wrong.name} />
              <ParleyField label="New password" name="password" type="password" autoComplete="new-password" hint="8 characters or more." error={wrong.password} />
            </>
          )}
          <FieldError>{error}</FieldError>
          <ParleyButton type="submit" size="lg" pending={pending === "join"}>Join</ParleyButton>
          <ParleyButton kind="quiet" pending={pending === "no"} onClick={() => void run("no", onDecline)}>No, thanks</ParleyButton>
        </form>
      )}
    </div>
  )
}

export { ParleyJoin, type ParleyInvite }

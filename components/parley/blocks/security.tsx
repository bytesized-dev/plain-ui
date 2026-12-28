"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { MonitorIcon } from "@/components/icons/monitor"
import { SmartphoneIcon } from "@/components/icons/smartphone"
import { ParleySettingGroup, ParleySettingRow } from "@/components/parley/blocks/settings"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyCodeInput } from "@/components/parley/ui/code-input"
import { ParleyConfirm, ParleyDialog, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyTag } from "@/components/parley/ui/tag"
import { CopyButton } from "@/components/ui/copy-button"
import { toast } from "@/components/ui/toast"

type ParleySession = { id: string; /** Such as "Chrome on a Mac". */ device: string; phone?: boolean; place: string; /** In words, such as "2 days ago". */ seen: string; /** This is the one in use. */ here?: boolean }

/** The password, a second step when signing in, and the devices that are signed in. */
function ParleySecurity({ twoStep, onStartTwoStep, onTwoStep, onPassword, sessions = [], onEndSession }: { twoStep: boolean; /** Makes the key an authenticator app asks for, a new one for each person. */ onStartTwoStep: () => Promise<{ secret: string } | { error: string }>; /** On with a code from the app, off without one. Turned on, it can answer spare codes, which are shown once. */ onTwoStep: (on: boolean, code?: string) => SaveAnswer; onPassword: (old: string, next: string) => SaveAnswer; sessions?: ParleySession[]; onEndSession?: (id: string) => SaveAnswer }) {
  const [open, setOpen] = React.useState<"password" | "on" | "off">()
  const [spare, setSpare] = React.useState<string[]>([])
  const [code, setCode] = React.useState("")
  const [secret, setSecret] = React.useState("")
  const [starting, setStarting] = React.useState(false)
  const [ending, setEnding] = React.useState("")
  async function copy() {
    const done = await attempt(() => navigator.clipboard.writeText(spare.join("\n")), "They were not copied. Write them down.")
    if (done.ok) toast.success("Copied")
    else toast.error(done.message)
  }
  const close = (next: boolean) => !next && setOpen(undefined)
  return (
    <>
      <ParleySettingGroup title="Signing in">
        <ParleySettingRow title="Password" hint="Use one that you use nowhere else.">
          <ParleyButton type="button" kind="outline" onClick={() => setOpen("password")}>Change</ParleyButton>
        </ParleySettingRow>
        <ParleySettingRow title="Second step" hint={twoStep ? "On. A new device needs a code from your authenticator app." : "Asks for a code from an app on your phone when you sign in on a new device."}>
          <ParleyButton
            type="button"
            kind="outline"
            pending={starting}
            onClick={async () => {
              if (twoStep) return setOpen("off")
              setStarting(true)
              const made = await attempt(onStartTwoStep, "It did not start. Try again.")
              setStarting(false)
              if (!made.ok) return void toast.error(made.message)
              setSecret((made.value as { secret: string }).secret)
              setCode("")
              setOpen("on")
            }}
          >
            {twoStep ? "Turn off" : "Turn on"}
          </ParleyButton>
        </ParleySettingRow>
      </ParleySettingGroup>
      <ParleySettingGroup title="Where you are signed in">
        {sessions.map((session) => (
          <div key={session.id} className="flex min-w-0 items-center gap-3 py-3">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-fill [&_svg]:size-4">{session.phone ? <SmartphoneIcon play="none" /> : <MonitorIcon play="none" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{session.device}</span>
              <span className="block truncate text-[13px] text-ink-2">{session.place}, {session.seen}</span>
            </span>
            {session.here ? (
              <ParleyTag tone="ok">This one</ParleyTag>
            ) : (
              onEndSession && (
                <ParleyButton
                  type="button"
                  kind="outline"
                  size="sm"
                  aria-label={`Sign out ${session.device}`}
                  pending={ending === session.id}
                  onClick={async () => {
                    setEnding(session.id)
                    const done = await attempt(() => onEndSession(session.id), "It did not work. Try again.")
                    setEnding("")
                    if (!done.ok) toast.error(done.message)
                  }}
                >
                  Sign out
                </ParleyButton>
              )
            )}
          </div>
        ))}
      </ParleySettingGroup>
      <ParleyFormDialog
        open={open === "password"}
        onOpenChange={close}
        title="Change your password"
        submit="Change it"
        onSubmit={async (form) => {
          const old = String(form.get("old"))
          const next = String(form.get("next"))
          if (!old) return { error: "Write the password you have now." }
          if (next.length < 8) return { error: "The new password needs 8 characters or more." }
          const answer = await attempt(() => onPassword(old, next), "It was not changed. Try again.")
          if (!answer.ok) return { error: answer.message }
          toast.success("Your password is changed")
        }}
      >
        <ParleyField name="old" type="password" autoComplete="current-password" label="The one you have now" />
        <ParleyField name="next" type="password" autoComplete="new-password" label="New password" hint="8 characters or more." />
      </ParleyFormDialog>
      <ParleyFormDialog
        open={open === "on"}
        onOpenChange={close}
        title="Turn on the second step"
        description="Add this key to an authenticator app on your phone. Then write the code it shows."
        submit="Turn it on"
        onSubmit={async () => {
          if (code.length < 6) return { error: "Write the 6 digits from the app." }
          const answer = await onTwoStep(true, code)
          if (typeof answer !== "object" || !answer || !("codes" in answer)) return answer as { error?: string }
          setSpare((answer as { codes: string[] }).codes)
        }}
      >
        <div className="flex items-center justify-between gap-3 rounded-[12px] bg-fill py-2 ps-4 pe-2">
          <code className="min-w-0 font-mono text-[14px] tracking-wide wrap-anywhere">{secret}</code>
          <CopyButton value={secret} label="Copy the key" className="size-9 shrink-0" />
        </div>
        <ParleyCodeInput label="Code from the app" value={code} onChange={setCode} className="w-full" />
      </ParleyFormDialog>
      <ParleyDialog
        stays
        open={spare.length > 0}
        onOpenChange={() => setSpare([])}
        title="Keep your spare codes"
        description="Each one lets you in once when you don't have your phone. You see them only now."
        footer={
          <>
            <ParleyButton kind="outline" onClick={() => void copy()}>Copy them</ParleyButton>
            <ParleyButton onClick={() => setSpare([])}>I kept them</ParleyButton>
          </>
        }
      >
        <ul aria-label="Spare codes" className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-[12px] bg-fill p-4 font-mono text-[14px]">{spare.map((one) => <li key={one}>{one}</li>)}</ul>
      </ParleyDialog>
      <ParleyConfirm open={open === "off"} onOpenChange={close} title="Turn off the second step?" description="Your password alone will be enough to sign in, and your spare codes stop working." action="Turn it off" onConfirm={() => onTwoStep(false)} />
    </>
  )
}

export { ParleySecurity, type ParleySession }

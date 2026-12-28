"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyCodeInput } from "@/components/parley/ui/code-input"
import { ParleyField } from "@/components/parley/ui/field"
import { Checkbox } from "@/components/ui/checkbox"

/** `spare`: one of the codes they kept, for when the phone is gone. */
type ParleySecondStep = { code: string; spare: boolean; /** Do not ask for it on this device for a while. */ trust: boolean }

/** The code that is asked for after the password, or one of the spare codes. */
function ParleyTwoStep({ email, days = 30, onCode, onBack }: { /** Left out when they come from a link. */ email?: string; /** For how long a device is trusted. */ days?: number; onCode: (step: ParleySecondStep) => SaveAnswer; onBack: () => void }) {
  const [spare, setSpare] = React.useState(false)
  const [code, setCode] = React.useState("")
  const [trust, setTrust] = React.useState(false)
  const [error, setError] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const root = React.useRef<HTMLFormElement>(null)
  const id = React.useId()
  const field = () => root.current?.querySelector<HTMLInputElement>("input:not([type=checkbox])")

  async function check(given: string) {
    if (pending) return
    if (spare ? !given.trim() : given.length < 6) {
      setError(spare ? "Write one of your spare codes." : "Write the 6 digits from the app.")
      return field()?.focus()
    }
    setError("")
    setPending(true)
    const done = await attempt(() => onCode({ code: given.trim(), spare, trust }), "It did not work. Try again.")
    /* Once it is right, the app is on its way. */
    if (done.ok) return
    setPending(false)
    setError(done.message)
    if (!spare) setCode("")
    requestAnimationFrame(() => field()?.focus())
  }
  return (
    <form
      ref={root}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void check(code)
      }}
      className="grid w-full max-w-[400px] grid-cols-[minmax(0,1fr)] gap-6"
    >
      <div className="grid gap-2 text-center">
        <h1 className="text-[26px] leading-tight font-medium tracking-[-0.02em]">{spare ? "Use a spare code" : "Write the code"}</h1>
        <p className="text-[15px] text-pretty text-ink-2">
          {spare ? "You got them when you turned on the second step. Each one works once." : email ? <>Open the authenticator app on your phone, and look for <span className="wrap-anywhere">{email}</span>.</> : "Open the authenticator app on your phone."}
        </p>
      </div>
      <div className="grid gap-4">
        {spare ? (
          <ParleyField key="spare" label="Spare code" autoFocus autoComplete="off" spellCheck={false} maxLength={20} value={code} onChange={(event) => setCode(event.target.value)} error={error} />
        ) : (
          <ParleyCodeInput key="app" label="Code from the app" autoFocus value={code} onChange={setCode} error={error} />
        )}
        <label htmlFor={`${id}-trust`} className="flex min-h-10 cursor-pointer items-center gap-2.5">
          <Checkbox id={`${id}-trust`} checked={trust} onCheckedChange={(next) => setTrust(next === true)} />
          Don&apos;t ask on this device for {days} days
        </label>
      </div>
      <div className="grid gap-2">
        <ParleyButton type="submit" size="lg" pending={pending}>Log in</ParleyButton>
        <ParleyButton
          kind="quiet"
          disabled={pending}
          onClick={() => {
            setSpare(!spare)
            setCode("")
            setError("")
          }}
        >
          {spare ? "Use the app after all" : "I don't have my phone"}
        </ParleyButton>
        <ParleyButton kind="quiet" disabled={pending} onClick={onBack}>Log in with another account</ParleyButton>
      </div>
    </form>
  )
}

export { ParleyTwoStep, type ParleySecondStep }

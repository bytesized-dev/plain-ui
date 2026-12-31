"use client"

import { useState } from "react"

import { CopyButton } from "@/components/ui/copy-button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { QrCode } from "@/components/ui/qr-code"

export function ShareLink() {
  const [link, setLink] = useState("https://example.com/menu")

  return (
    <div className="grid w-full max-w-xs justify-items-center gap-4">
      <QrCode value={link} label="QR code for your link" className="size-40" />
      <Field className="w-full">
        <FieldLabel>Link</FieldLabel>
        <Input value={link} onChange={(event) => setLink(event.target.value)} />
      </Field>
    </div>
  )
}

export function SetupKey() {
  const key = "JBSWY3DPEHPK3PXP"

  return (
    <div className="flex w-full max-w-md flex-wrap items-center gap-5">
      <QrCode value={`otpauth://totp/Plain%20UI:jo@example.com?secret=${key}&issuer=Plain%20UI`} label="QR code for your sign in app" className="size-36" />
      <div className="min-w-0 flex-1 basis-44 text-[length:var(--fs-ui)]">
        <p className="font-medium text-ink">Scan it with your sign in app</p>
        <p className="mt-1 text-ink-2">Or type this key in the app.</p>
        <p className="mt-2 flex items-center gap-1 font-mono text-[13px] text-ink">
          {key}
          <CopyButton value={key} label="Copy key" />
        </p>
      </div>
    </div>
  )
}

export function Levels() {
  const levels = [
    { level: "L", text: "About 7%" },
    { level: "M", text: "About 15%" },
    { level: "Q", text: "About 25%" },
    { level: "H", text: "About 30%" },
  ] as const

  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-4">
      {levels.map(({ level, text }) => (
        <li key={level} className="grid justify-items-center gap-2 text-center">
          <QrCode value="https://example.com/orders/20481" level={level} label={`The same link at level ${level}`} className="size-28" />
          <p className="text-[13px] text-ink-2">
            <span className="font-medium text-ink">{level}</span> {text}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function TooLong() {
  const guestList = "Jo Rivera, table 4. ".repeat(200)

  return <QrCode value={guestList} label="QR code for the guest list" tooLong="This list is too long for a code. Share a link to it." className="size-40" />
}

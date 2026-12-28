"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { hostOf, hostProblem, type FormAddress } from "@/lib/form-share"
import { CheckIcon } from "@/components/icons/check"
import { GlobeIcon } from "@/components/icons/globe"
import { PlusIcon } from "@/components/icons/plus"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyTag } from "@/components/parley/ui/tag"
import { CopyButton } from "@/components/ui/copy-button"
import { FieldError } from "@/components/ui/field"

const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })

/** Web addresses of your own for your forms: add one, put its records at your domain company, and check them. */
function ParleyAddresses({ addresses = [], used, onAdd, onCheck, onDelete }: { addresses?: FormAddress[]; /** How many forms are on one, by its id. */ used?: Record<string, number>; onAdd: (host: string) => SaveAnswer; onCheck: (id: string) => SaveAnswer; onDelete: (id: string) => SaveAnswer }) {
  const [adding, setAdding] = React.useState(false)
  const [deleting, setDeleting] = React.useState<FormAddress>()
  const [last, setLast] = React.useState<FormAddress>()
  const add = React.useRef<HTMLButtonElement>(null)
  if (deleting && deleting !== last) setLast(deleting)
  const forms = (last && used?.[last.id]) ?? 0
  const button = (
    <ParleyButton ref={add} onClick={() => setAdding(true)}>
      <PlusIcon />
      Add an address
    </ParleyButton>
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-prose min-w-0 flex-1 basis-64 text-ink-2">Your forms can be on an address of your own, such as forms.example.com, so people see your name in the link.</p>
        {addresses.length > 0 && button}
      </div>
      {addresses.length === 0 && (
        <ParleyEmpty title="No address of your own yet" action={button}>
          You need a domain, and a few minutes at the company where you bought it.
        </ParleyEmpty>
      )}
      {addresses.map((one) => (
        <Address key={one.id} address={one} used={used?.[one.id] ?? 0} onCheck={() => onCheck(one.id)} onDelete={() => setDeleting(one)} />
      ))}
      <ParleyFormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Add an address"
        description="Put a word in front of your domain. Your site itself stays where it is."
        submit="Go on"
        onSubmit={(form) => {
          const host = hostOf(String(form.get("host")))
          const problem = hostProblem(host)
          return problem ? { error: problem } : onAdd(host)
        }}
      >
        <ParleyField name="host" label="Address" maxLength={253} placeholder="forms.example.com" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="url" />
      </ParleyFormDialog>
      <ParleyConfirm
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={`Remove ${last?.host ?? ""}?`}
        description={forms ? `${forms === 1 ? "One form is" : `${forms} forms are`} on it. ${forms === 1 ? "It goes" : "They go"} back to the usual address, and links with this one stop working.` : "Links with this address stop working."}
        action="Remove the address"
        onConfirm={() => onDelete(last!.id)}
        /* The button that opened this is gone with its card. */
        focusAfter={add}
      />
    </div>
  )
}

function Address({ address, used, onCheck, onDelete }: { address: FormAddress; used: number; onCheck: () => SaveAnswer; onDelete: () => void }) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const card = React.useRef<HTMLElement>(null)
  const missing = address.records.filter((one) => !one.found).length

  async function look() {
    if (pending) return
    setPending(true)
    setError("")
    const done = await attempt(onCheck, "We could not look. Try again.")
    setPending(false)
    if (!done.ok) setError(done.message)
    /* When everything is there the button goes away, so the focus stays on the card. */
    setTimeout(() => {
      if (document.activeElement === document.body) card.current?.focus()
    })
  }

  return (
    <section ref={card} tabIndex={-1} aria-label={address.host} className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-(--card-radius) border border-line bg-surface p-4 outline-none sm:p-5">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-fill [&_svg]:size-4.5">
          <GlobeIcon />
        </span>
        <div className="min-w-0 flex-1 basis-40 leading-snug">
          <h2 className="font-medium wrap-anywhere">{address.host}</h2>
          <p className="text-[13px] text-ink-2">{address.ready ? (used ? `${used === 1 ? "1 form is" : `${used} forms are`} on it.` : "No form is on it yet. Pick it under Share.") : "Your links use it when the records are there."}</p>
        </div>
        <ParleyTag tone={address.ready ? "ok" : "warn"}>{address.ready ? "Works" : "Not ready"}</ParleyTag>
        <ParleyButton kind="outline" size="sm" aria-label={`Remove ${address.host}`} onClick={onDelete}>
          Remove
        </ParleyButton>
      </div>
      {!address.ready && (
        <>
          <p className="max-w-prose text-ink-2">Go to the company where you bought your domain, open its DNS settings, and add these two records.</p>
          <ul className="grid gap-3">
            {address.records.map((one) => (
              <li key={one.type + one.name} className="grid grid-cols-[minmax(0,1fr)] gap-2.5 rounded-[12px] bg-fill p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{one.type}</p>
                  <span className="flex items-center gap-1.5 text-[13px] text-ink-2 [&_svg]:size-3.5">
                    {one.found && <CheckIcon aria-hidden play="none" className="text-ok-ink" />}
                    {one.found ? "Found" : address.checkedAt ? "Not found yet" : "To add"}
                  </span>
                </div>
                <Copied label="Name" value={one.name} type={one.type} />
                <Copied label="Value" value={one.value} type={one.type} />
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-ink-2">Some companies add the end of the name themselves. Then write only what is in front of your domain.</p>
          <FieldError>{error}</FieldError>
          <div className="flex flex-wrap items-center gap-3">
            <ParleyButton pending={pending} onClick={look}>
              {address.checkedAt ? "Look again" : "Check the records"}
            </ParleyButton>
            <p role="status" className="min-w-0 flex-1 basis-48 text-[13px] text-ink-2">
              {address.checkedAt && !pending && `At ${time.format(new Date(address.checkedAt))} ${missing === 1 ? "one record was" : `${missing} records were`} missing. A new record can take an hour to show.`}
            </p>
          </div>
        </>
      )}
    </section>
  )
}

function Copied({ label, value, type }: { label: string; value: string; type: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="w-11 shrink-0 text-[13px] text-ink-2">{label}</span>
      <code className="min-w-0 flex-1 font-mono text-[13px] wrap-anywhere">{value}</code>
      <CopyButton value={value} label={`Copy the ${label.toLowerCase()} of the ${type} record`} className="size-8 shrink-0" />
    </div>
  )
}

export { ParleyAddresses }

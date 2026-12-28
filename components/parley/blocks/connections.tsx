"use client"

import * as React from "react"

import { attempt, newId, type SaveAnswer } from "@/lib/block-utils"
import type { FormConnection, FormDelivery } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { SendIcon } from "@/components/icons/send"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

type ParleyApp = {
  id: string
  name: string
  about: string
  icon?: React.ReactNode
  /** What it needs to know for one form, such as "Channel", and an example. */
  target: string
  placeholder?: string
  /** The target is an address on the web. */
  isUrl?: boolean
  /** It is joined to an account first. */
  joins?: boolean
  /** The account it is joined to. */
  account?: string
}

const tile = "grid size-10 shrink-0 place-items-center rounded-[12px] bg-(--tint) text-(--tint-ink) [&_svg]:size-[18px]"
const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

/** The apps of the workspace. One is joined with a button, and let go after a question. */
function ParleyApps({ apps, uses = {}, onConnect, onDisconnect }: { apps: ParleyApp[]; /** The names of the forms that use each app, by its id. */ uses?: Record<string, string[]>; onConnect: (id: string) => SaveAnswer; onDisconnect: (id: string) => SaveAnswer }) {
  const [busy, setBusy] = React.useState("")
  const [asking, setAsking] = React.useState<ParleyApp>()
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {apps.map((app) => (
          <li key={app.id} className="flex min-w-0 flex-col gap-4 rounded-(--card-radius) border border-line bg-surface p-4">
            <div className="flex items-start gap-3">
              <span aria-hidden className={tile}>{app.icon}</span>
              <div className="min-w-0 flex-1 leading-snug">
                <h2 className="text-[15px] font-medium">{app.name}</h2>
                <p className="text-ink-2">{app.about}</p>
              </div>
              {app.account && <ParleyTag tone="ok">On</ParleyTag>}
            </div>
            <div className="mt-auto flex min-h-8 items-center justify-between gap-3">
              <p className="min-w-0 truncate text-[13px] text-ink-2">{uses[app.id]?.length ? `Used by ${uses[app.id].length === 1 ? uses[app.id][0] : `${uses[app.id].length} forms`}` : app.account ? `As ${app.account}` : app.joins ? "" : "Add it to a form under Connect"}</p>
              {app.account ? (
                <ParleyButton kind="outline" size="sm" aria-label={`Disconnect ${app.name}`} onClick={() => setAsking(app)}>Disconnect</ParleyButton>
              ) : (
                app.joins && (
                  <ParleyButton
                    kind="outline"
                    size="sm"
                    aria-label={`Connect ${app.name}`}
                    pending={busy === app.id}
                    onClick={async () => {
                      setBusy(app.id)
                      const done = await attempt(() => onConnect(app.id), `${app.name} was not connected. Try again.`)
                      setBusy("")
                      if (done.ok) toast.success(`${app.name} is connected`)
                      else toast.error(done.message)
                    }}
                  >
                    Connect
                  </ParleyButton>
                )
              )}
            </div>
          </li>
        ))}
      </ul>
      <ParleyConfirm open={!!asking} onOpenChange={(open) => !open && setAsking(undefined)} title={`Disconnect ${asking?.name ?? ""}?`} description="Every form stops sending answers to it. What it already has stays there." action="Disconnect" onConfirm={() => onDisconnect(asking!.id)} />
    </>
  )
}

/** Where the answers of one form go too: what is on, how the last ones went, and what can be added. */
function ParleyFormConnections({ connections, apps, onChange, onJoin, onTest }: { connections: FormConnection[]; apps: ParleyApp[]; onChange: (connections: FormConnection[]) => SaveAnswer; /** Joins an app to an account first. */ onJoin: (app: string) => SaveAnswer; /** Sends one made-up answer. With a delivery it sends that one again. */ onTest: (id: string, delivery?: string) => SaveAnswer }) {
  const [adding, setAdding] = React.useState<ParleyApp>()
  const [last, setLast] = React.useState<ParleyApp>()
  if (adding && adding !== last) setLast(adding)
  const [removing, setRemoving] = React.useState<FormConnection>()
  const [open, setOpen] = React.useState("")

  return (
    <div className="grid gap-8">
      {connections.length > 0 && (
        <section aria-label="On this form" className="grid gap-3">
          <h2 className="text-[15px] font-semibold">On this form</h2>
          <ul className="grid gap-3">
            {connections.map((one) => {
              const app = apps.find((other) => other.id === one.app)
              const newest = one.log[0]
              return (
                <li key={one.id} className="rounded-(--card-radius) border border-line bg-surface">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
                    <span aria-hidden className={cn(tile, !one.on && "bg-fill text-ink-2")}>{app?.icon}</span>
                    <div className="min-w-0 flex-1 basis-40 leading-snug">
                      <h3 className="font-medium">{app?.name ?? one.app}</h3>
                      <p className="text-[13.5px] wrap-anywhere text-ink-2">{one.target}</p>
                    </div>
                    {!one.on ? <ParleyTag>Paused</ParleyTag> : newest && !newest.ok ? <ParleyTag tone="danger">The last one failed</ParleyTag> : null}
                    <Switch aria-label={`Send answers to ${app?.name ?? one.app}, ${one.target}`} checked={one.on} onCheckedChange={(on) => run(() => onChange(connections.map((other) => (other.id === one.id ? { ...other, on } : other))))} />
                    <ParleyIconButton label={`Remove ${app?.name ?? one.app}, ${one.target}`} onClick={() => setRemoving(one)}>
                      <TrashIcon />
                    </ParleyIconButton>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-2.5 py-2">
                    <ParleyButton kind="quiet" size="sm" aria-expanded={open === one.id} aria-controls={`log-${one.id}`} onClick={() => setOpen(open === one.id ? "" : one.id)}>
                      <ChevronDownIcon className={cn("transition-transform", open === one.id && "rotate-180")} />
                      {one.log.length ? "What was sent" : "Nothing was sent yet"}
                    </ParleyButton>
                    <Test onTest={() => onTest(one.id)} />
                  </div>
                  <div id={`log-${one.id}`} hidden={open !== one.id} className="border-t border-line">
                    <Log log={one.log} onAgain={(delivery) => onTest(one.id, delivery)} />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <section aria-label="Add" className="grid gap-3">
        <h2 className="text-[15px] font-semibold">{connections.length ? "Add one more" : "Send every answer to"}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {apps.map((app) => (
            <li key={app.id}>
              <button type="button" onClick={() => setAdding(app)} className="flex h-full w-full cursor-pointer items-center gap-3 rounded-(--card-radius) border border-line bg-surface p-4 text-start hover:border-line-strong focus-ring">
                <span aria-hidden className={tile}>{app.icon}</span>
                <span className="min-w-0 leading-snug">
                  <span className="block font-medium">{app.name}</span>
                  <span className="block text-[13.5px] text-ink-2">{app.about}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <ParleyFormDialog
        open={!!adding}
        onOpenChange={(next) => !next && setAdding(undefined)}
        title={last?.name ?? ""}
        description={last?.joins && !last.account ? `${last.about} We ask for your account there first.` : last?.about}
        submit={last?.joins && !last.account ? "Sign in and add" : "Add it"}
        onSubmit={async (form) => {
          const app = last!
          const target = String(form.get("target")).trim()
          if (!target) return { error: "Write where the answers go." }
          if (app.isUrl && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(target)) return { error: "Write a whole address that starts with https://." }
          if (connections.some((one) => one.app === app.id && one.target === target)) return { error: "The answers go there already." }
          if (app.joins && !app.account) {
            const joined = await attempt(() => onJoin(app.id), `${app.name} was not connected. Try again.`)
            if (!joined.ok) return { error: joined.message }
          }
          return onChange([...connections, { id: newId("connection"), app: app.id, target, on: true, log: [] }])
        }}
      >
        <ParleyField name="target" label={last?.target ?? ""} placeholder={last?.placeholder} type={last?.isUrl ? "url" : "text"} hint={last?.isUrl ? "It gets a POST with the answer as JSON, right after someone sends it." : undefined} />
      </ParleyFormDialog>
      <ParleyConfirm open={!!removing} onOpenChange={(next) => !next && setRemoving(undefined)} title="Stop sending answers there?" description={`${removing?.target ?? ""} gets no new answers. What it has stays.`} action="Remove it" onConfirm={() => onChange(connections.filter((one) => one.id !== removing!.id))} />
    </div>
  )
}

async function run(call: () => SaveAnswer, good?: string) {
  const done = await attempt(call, "It did not work. Try again.")
  if (!done.ok) toast.error(done.message)
  else if (good) toast.success(good)
}

function Test({ onTest }: { onTest: () => SaveAnswer }) {
  const [pending, setPending] = React.useState(false)
  return (
    <ParleyButton
      kind="outline"
      size="sm"
      pending={pending}
      onClick={async () => {
        setPending(true)
        await run(onTest, "The test arrived")
        setPending(false)
      }}
    >
      <SendIcon />
      Send a test
    </ParleyButton>
  )
}

function Log({ log, onAgain }: { log: FormDelivery[]; onAgain: (id: string) => SaveAnswer }) {
  const [busy, setBusy] = React.useState("")
  if (!log.length) return <p className="p-4 text-ink-2">The first answer shows here, with what the other side said.</p>
  return (
    <ul className="divide-y divide-line">
      {log.map((one) => (
        <li key={one.id} className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
          <ParleyTag tone={one.ok ? "ok" : "danger"}>{one.ok ? "Arrived" : "Failed"}</ParleyTag>
          <span className="min-w-0 flex-1 truncate">{one.said}</span>
          <time dateTime={one.at} className="text-[13px] text-ink-2">{when.format(new Date(one.at))}</time>
          {!one.ok && (
            <ParleyButton
              kind="outline"
              size="sm"
              pending={busy === one.id}
              onClick={async () => {
                setBusy(one.id)
                await run(() => onAgain(one.id), "It arrived this time")
                setBusy("")
              }}
            >
              Send again
            </ParleyButton>
          )}
        </li>
      ))}
    </ul>
  )
}

export { ParleyApps, ParleyFormConnections, type ParleyApp }

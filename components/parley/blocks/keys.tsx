"use client"

import * as React from "react"

import { attempt, type SaveAnswer } from "@/lib/block-utils"
import { PlusIcon } from "@/components/icons/plus"
import { ParleySettingGroup } from "@/components/parley/blocks/settings"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyDialog, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { CopyButton } from "@/components/ui/copy-button"

type ParleyKey = { id: string; name: string; /** The end of it, to tell keys apart. */ last4: string; createdAt: string; usedAt?: string }

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

/** The keys a program uses to read answers. A new one is shown once. */
function ParleyKeys({ keys = [], onMake, onDelete }: { keys?: ParleyKey[]; /** Answers the whole key, or why there is none. */ onMake: (name: string) => Promise<{ secret: string } | { error: string }>; onDelete: (id: string) => SaveAnswer }) {
  const [making, setMaking] = React.useState(false)
  const [secret, setSecret] = React.useState("")
  const [asking, setAsking] = React.useState<ParleyKey>()
  return (
    <>
      <ParleySettingGroup title="Access keys" description="A key reads your forms and answers. Give each program its own, so you can take one back." action={<ParleyButton onClick={() => setMaking(true)}><PlusIcon />New key</ParleyButton>}>
        {keys.map((key) => (
          <div key={key.id} className="flex min-w-0 items-center gap-3 py-3">
            <div className="min-w-0 flex-1 leading-snug">
              <p className="truncate font-medium">{key.name}</p>
              <p className="text-[13px] text-ink-2">
                Ends in <span className="font-mono">{key.last4}</span>. Made {day.format(new Date(key.createdAt))}. {key.usedAt ? `Last used ${day.format(new Date(key.usedAt))}.` : "Not used yet."}
              </p>
            </div>
            <ParleyButton kind="outline" size="sm" aria-label={`Delete the key ${key.name}`} onClick={() => setAsking(key)}>
              Delete
            </ParleyButton>
          </div>
        ))}
        {keys.length === 0 && <p className="py-3.5 text-ink-2">There are no keys yet.</p>}
      </ParleySettingGroup>
      <ParleyFormDialog
        open={making}
        onOpenChange={setMaking}
        title="New key"
        submit="Make the key"
        onSubmit={async (form) => {
          const name = String(form.get("name")).trim()
          if (!name) return { error: "Give it a name, such as the program that uses it." }
          const made = await attempt(() => onMake(name), "The key was not made. Try again.")
          if (!made.ok) return { error: made.message }
          setSecret((made.value as { secret: string }).secret)
        }}
      >
        <ParleyField name="name" label="Name" maxLength={60} placeholder="Website" />
      </ParleyFormDialog>
      <ParleyDialog open={!!secret} onOpenChange={(open) => !open && setSecret("")} title="Copy your key now" description="You can't see it again after you close this." footer={<ParleyButton onClick={() => setSecret("")}>I have it</ParleyButton>}>
        <div className="flex items-center justify-between gap-3 rounded-[12px] bg-fill py-2 ps-4 pe-2">
          <code className="min-w-0 font-mono text-[13px] wrap-anywhere">{secret}</code>
          <CopyButton value={secret} label="Copy the key" className="size-9 shrink-0" />
        </div>
      </ParleyDialog>
      <ParleyConfirm open={!!asking} onOpenChange={(open) => !open && setAsking(undefined)} title={`Delete the key ${asking?.name ?? ""}?`} description="A program that uses it can't read anything any more." action="Delete the key" onConfirm={() => onDelete(asking!.id)} />
    </>
  )
}

export { ParleyKeys, type ParleyKey }

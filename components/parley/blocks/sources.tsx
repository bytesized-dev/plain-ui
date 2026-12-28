"use client"

import * as React from "react"

import { newId, type SaveAnswer } from "@/lib/block-utils"
import type { FormSource } from "@/lib/form-model"
import { linkFrom, sourceKey } from "@/lib/form-share"
import { QrCodeIcon } from "@/components/icons/qr-code"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { PlusIcon } from "@/components/icons/plus"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyLinkCode } from "@/components/parley/blocks/share-link"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyDialog, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { CopyButton } from "@/components/ui/copy-button"

const count = (n: number) => n.toLocaleString("en-US")

/** A link for each place you share the form, with how many people came by it and how many of them answered. */
function ParleySources({ sources = [], link, onChange }: { sources?: FormSource[]; /** The link of the form. Each of these adds its own end to it. */ link: string; onChange: (sources: FormSource[]) => SaveAnswer }) {
  const [editing, setEditing] = React.useState<FormSource | "new">()
  const [deleting, setDeleting] = React.useState<FormSource>()
  /* Kept while a dialog closes, so its words stay on the way out. */
  const [last, setLast] = React.useState<FormSource>()
  const [scanning, setScanning] = React.useState<FormSource>()
  const add = React.useRef<HTMLButtonElement>(null)
  const about = deleting ?? scanning ?? (editing === "new" ? undefined : editing)
  if (about && about !== last) setLast(about)
  const old = editing === "new" ? undefined : last

  return (
    <section aria-label="A link for each place" className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid min-w-0 flex-1 basis-60 gap-1.5">
          <h2 className="text-[15px] font-semibold">A link for each place</h2>
          <p className="text-ink-2">Use one in your newsletter and one on your shop door, and see which works.</p>
        </div>
        <ParleyButton ref={add} kind="outline" onClick={() => setEditing("new")}>
          <PlusIcon />
          New link
        </ParleyButton>
      </div>
      {sources.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {sources.map((one) => (
            <li key={one.id} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 py-3 last:pb-0">
              <div className="min-w-0 flex-1 basis-44 leading-snug">
                <p className="truncate font-medium">{one.name}</p>
                <p className="truncate text-[13px] text-ink-2">{linkFrom(link, one.key).replace(/^https?:\/\//, "")}</p>
              </div>
              <p className="text-[13.5px] whitespace-nowrap text-ink-2 tabular-nums">
                {one.views === 1 ? "1 visit" : `${count(one.views)} visits`}, <span className="text-ink">{one.answers === 1 ? "1 answer" : `${count(one.answers)} answers`}</span>
              </p>
              <span className="flex items-center gap-1 max-sm:ms-auto">
                <CopyButton value={linkFrom(link, one.key)} label={`Copy the link for ${one.name}`} className="size-9" />
                <ParleyMenu>
                  <ParleyMenuTrigger asChild>
                    <ParleyIconButton label={`More for ${one.name}`} size="sm">
                      <MoreIcon />
                    </ParleyIconButton>
                  </ParleyMenuTrigger>
                  <ParleyMenuContent align="end">
                    <ParleyMenuItem onSelect={() => setScanning(one)}>
                      <QrCodeIcon />
                      Show as a code
                    </ParleyMenuItem>
                    <ParleyMenuItem onSelect={() => setEditing(one)}>
                      <PencilIcon />
                      Rename
                    </ParleyMenuItem>
                    <ParleyMenuItem className="text-danger-ink" onSelect={() => setDeleting(one)}>
                      <TrashIcon />
                      Delete
                    </ParleyMenuItem>
                  </ParleyMenuContent>
                </ParleyMenu>
              </span>
            </li>
          ))}
        </ul>
      )}
      <ParleyFormDialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(undefined)}
        title={old ? "Rename the link" : "New link"}
        description={old ? "Only you see the name. The link stays the same." : "Name the place where you share it. Only you see the name."}
        submit={old ? "Save" : "Make the link"}
        onSubmit={(form) => {
          const name = String(form.get("name")).trim()
          if (!name) return { error: "Give it a name, such as Newsletter." }
          if (sources.some((one) => one.id !== old?.id && one.name.toLowerCase() === name.toLowerCase())) return { error: "You have a link with this name already." }
          return onChange(old ? sources.map((one) => (one.id === old.id ? { ...one, name } : one)) : [...sources, { id: newId("source"), name, key: sourceKey(name, sources), views: 0, answers: 0 }])
        }}
      >
        <ParleyField name="name" label="Name" maxLength={40} placeholder="Newsletter" defaultValue={old?.name} />
      </ParleyFormDialog>
      <ParleyDialog open={!!scanning} onOpenChange={(open) => !open && setScanning(undefined)} title={last?.name ?? ""} description="Print it where people can point their phone at it.">
        {last && <ParleyLinkCode link={linkFrom(link, last.key)} name={last.name} className="flex-col justify-center" />}
      </ParleyDialog>
      <ParleyConfirm
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={`Delete the link for ${last?.name ?? ""}?`}
        description="People who have it still come to the form. You just don't see any more that they came by it."
        action="Delete the link"
        onConfirm={() => onChange(sources.filter((one) => one.id !== last?.id))}
        /* The button that opened this is gone with its row. */
        focusAfter={add}
      />
    </section>
  )
}

export { ParleySources }

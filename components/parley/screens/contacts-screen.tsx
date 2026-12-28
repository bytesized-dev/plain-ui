"use client"

import * as React from "react"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import { findContacts, type FormContact, type FormContactField, type FormContactGroup, type FormContactOrder } from "@/lib/form-contacts"
import { ColumnsIcon } from "@/components/icons/columns"
import { DownloadIcon } from "@/components/icons/download"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { PlusIcon } from "@/components/icons/plus"
import { TrashIcon } from "@/components/icons/trash"
import { UploadIcon } from "@/components/icons/upload"
import { UserPlusIcon } from "@/components/icons/user-plus"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyPeopleTable } from "@/components/parley/blocks/people-table"
import { ParleyPersonDialog, type ParleyPerson } from "@/components/parley/blocks/person-dialog"
import { ParleySendForm } from "@/components/parley/blocks/send-form"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm, ParleyFormDialog } from "@/components/parley/ui/dialog"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyField, ParleySearch } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuSeparator, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleySelect } from "@/components/parley/ui/select"

/** Everyone who left an address, in the groups you made. */
function ParleyContactsScreen({ contacts, groups, fields, forms = [], group: groupId, hrefOf, groupHref, importHref, fieldsHref, onNavigate, onAdd, onGroup, onDelete, onSaveGroup, onDeleteGroup, onSend, onDownload }: {
  contacts: FormContact[]
  groups: FormContactGroup[]
  fields: FormContactField[]
  /** The forms that are open, to send one. */
  forms?: { id: string; name: string }[]
  /** The group that is open. */
  group?: string
  hrefOf: (id: string) => string
  /** The address of a group, or of everyone. */
  groupHref: (id?: string) => string
  importHref: string
  fieldsHref: string
  onNavigate: (href: string) => void
  onAdd: (person: ParleyPerson) => SaveAnswer
  onGroup: (ids: string[], group: string, on: boolean) => SaveAnswer
  onDelete: (ids: string[]) => SaveAnswer
  /** Without an id it is a new one. */
  onSaveGroup: (group: { id?: string; name: string }) => SaveAnswer
  onDeleteGroup: (id: string) => SaveAnswer
  onSend: (formId: string, emails: string[], note: string) => SaveAnswer
  /** Gives these people as a file. */
  onDownload: (people: FormContact[]) => void
}) {
  const group = groups.find((one) => one.id === groupId)
  const [query, setQuery] = React.useState("")
  const [order, setOrder] = React.useState<FormContactOrder>("added")
  const [open, setOpen] = React.useState<"add" | "group" | "rename" | "delete" | "send">()
  const [sendTo, setSendTo] = React.useState<FormContact[]>([])
  const here = group ? contacts.filter((one) => one.groups.includes(group.id)) : contacts
  const shown = findContacts(here, { text: query, order })
  const bar = React.useRef<HTMLElement>(null)
  /* On a phone the bar scrolls, and the open group is always in sight. */
  React.useEffect(() => {
    const [box, active] = [bar.current, bar.current?.querySelector<HTMLElement>("[aria-current]")]
    if (box && active) box.scrollLeft += active.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - active.clientWidth) / 2
  }, [groupId])
  const dialog = (name: typeof open) => ({ open: open === name, onOpenChange: (next: boolean) => !next && setOpen(undefined) })
  const link = (href: string) => ({ href, onClick: (event: React.MouseEvent<HTMLAnchorElement>) => followLink(event, href, onNavigate) })
  const pill = "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 font-medium whitespace-nowrap hover:bg-hover focus-ring aria-[current=page]:border-transparent aria-[current=page]:bg-(--tint) aria-[current=page]:text-(--tint-ink)"

  return (
    <ParleyPage
      wide
      title={group?.name ?? "Contacts"}
      action={
        <div className="flex items-center gap-2">
          <ParleyMenu>
            <ParleyMenuTrigger asChild>
              <ParleyIconButton label="More" kind="outline">
                <MoreIcon />
              </ParleyIconButton>
            </ParleyMenuTrigger>
            <ParleyMenuContent align="end">
              {group && (
                <>
                  <ParleyMenuItem onSelect={() => setOpen("rename")}>
                    <PencilIcon />
                    Rename the group
                  </ParleyMenuItem>
                  <ParleyMenuItem onSelect={() => setOpen("delete")} className="text-danger-ink">
                    <TrashIcon />
                    Delete the group
                  </ParleyMenuItem>
                  <ParleyMenuSeparator />
                </>
              )}
              <ParleyMenuItem onSelect={() => onNavigate(importHref)}>
                <UploadIcon />
                Bring in a file
              </ParleyMenuItem>
              {here.length > 0 && (
                <ParleyMenuItem onSelect={() => onDownload(shown)}>
                  <DownloadIcon />
                  Download as CSV
                </ParleyMenuItem>
              )}
              <ParleyMenuItem onSelect={() => onNavigate(fieldsHref)}>
                <ColumnsIcon />
                Fields
              </ParleyMenuItem>
            </ParleyMenuContent>
          </ParleyMenu>
          <ParleyButton onClick={() => setOpen("add")}>
            <UserPlusIcon />
            Add a person
          </ParleyButton>
        </div>
      }
    >
      {(contacts.length > 0 || groups.length > 0) && (
        <nav ref={bar} aria-label="Groups" className="-mx-1 flex items-center gap-2 overflow-x-auto p-1">
          <a {...link(groupHref())} aria-current={group ? undefined : "page"} className={pill}>
            Everyone <Count n={contacts.length} />
          </a>
          {groups.map((one) => (
            <a key={one.id} {...link(groupHref(one.id))} aria-current={one.id === group?.id ? "page" : undefined} className={pill}>
              {one.name} <Count n={contacts.filter((person) => person.groups.includes(one.id)).length} />
            </a>
          ))}
          <ParleyButton kind="quiet" className="h-9 shrink-0 rounded-full" onClick={() => setOpen("group")}>
            <PlusIcon />
            New group
          </ParleyButton>
        </nav>
      )}
      {here.length === 0 ? (
        <ParleyEmpty
          title={group ? "Nobody is in this group yet" : "No contacts yet"}
          art={<ParleyArt src="art:leaves" />}
          action={
            group && contacts.length > 0 ? (
              <ParleyButton asChild kind="outline">
                <a {...link(groupHref())}>Pick people</a>
              </ParleyButton>
            ) : (
              <>
                <ParleyButton onClick={() => setOpen("add")}>Add a person</ParleyButton>
                <ParleyButton asChild kind="outline">
                  <a {...link(importHref)}>Bring in a file</a>
                </ParleyButton>
              </>
            )
          }
        >
          {group ? "Pick some people in Everyone, and add them to this group." : "Whoever leaves an email address in a form shows up here."}
        </ParleyEmpty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <ParleySearch label="Search people" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 basis-48 sm:max-w-80" />
            <ParleySelect label="Order" options={[{ value: "added", label: "Newest first" }, { value: "last", label: "Last answer first" }, { value: "name", label: "By name" }]} value={order} onValueChange={(next) => setOrder(next as FormContactOrder)} />
          </div>
          {shown.length ? (
            <ParleyPeopleTable
              key={group?.id}
              people={shown}
              groups={groups}
              group={group?.id}
              hrefOf={hrefOf}
              onNavigate={onNavigate}
              onSend={(ids) => {
                const picked = new Set(ids)
                setSendTo(shown.filter((one) => picked.has(one.id)))
                setOpen("send")
              }}
              onGroup={onGroup}
              onDelete={onDelete}
            />
          ) : (
            <ParleyEmpty title="Nobody fits" action={<ParleyButton kind="outline" onClick={() => setQuery("")}>Show everyone</ParleyButton>}>
              Try a part of a name, an address or a company.
            </ParleyEmpty>
          )}
        </>
      )}
      <ParleyPersonDialog {...dialog("add")} groups={groups} fields={fields} onSave={(person) => onAdd(group && !person.groups.includes(group.id) ? { ...person, groups: [...person.groups, group.id] } : person)} />
      <ParleySendForm {...dialog("send")} people={sendTo} forms={forms} onSend={onSend} />
      <GroupDialog {...dialog("group")} title="New group" submit="Make it" groups={groups} onSave={(name) => onSaveGroup({ name })} />
      {group && (
        <>
          <GroupDialog {...dialog("rename")} title="Rename the group" submit="Save" group={group} groups={groups} onSave={(name) => onSaveGroup({ id: group.id, name })} />
          <ParleyConfirm {...dialog("delete")} title={`Delete ${group.name}?`} description="The people stay in your contacts." action="Delete" onConfirm={() => onDeleteGroup(group.id)} />
        </>
      )}
    </ParleyPage>
  )
}

const Count = ({ n }: { n: number }) => <span className="text-[13px] font-normal tabular-nums opacity-80">{n.toLocaleString("en-US")}</span>

function GroupDialog({ group, groups, onSave, ...props }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; submit: string; group?: FormContactGroup; groups: FormContactGroup[]; onSave: (name: string) => SaveAnswer }) {
  return (
    <ParleyFormDialog
      {...props}
      onSubmit={(form) => {
        const name = String(form.get("name")).trim()
        if (!name) return { error: "Give it a name." }
        if (groups.some((one) => one.id !== group?.id && one.name.toLowerCase() === name.toLowerCase())) return { error: "There is a group with this name already." }
        return onSave(name)
      }}
    >
      <ParleyField name="name" label="Name" placeholder="Regulars" maxLength={40} defaultValue={group?.name} />
    </ParleyFormDialog>
  )
}

export { ParleyContactsScreen }

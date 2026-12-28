"use client"

import * as React from "react"

import { useKeepFocus } from "@/lib/block-hooks"
import { followLink, type SaveAnswer } from "@/lib/block-utils"
import { callName, type FormContact, type FormContactEvent, type FormContactField, type FormContactGroup } from "@/lib/form-contacts"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { MoreIcon } from "@/components/icons/more"
import { PencilIcon } from "@/components/icons/pencil"
import { SendIcon } from "@/components/icons/send"
import { TrashIcon } from "@/components/icons/trash"
import { ParleyPersonDialog, type ParleyPerson } from "@/components/parley/blocks/person-dialog"
import { ParleyPersonTimeline } from "@/components/parley/blocks/person-timeline"
import { ParleySendForm } from "@/components/parley/blocks/send-form"
import { ParleySettingSwitch } from "@/components/parley/blocks/settings"
import { ParleyAvatar } from "@/components/parley/ui/avatar"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyConfirm } from "@/components/parley/ui/dialog"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Spinner } from "@/components/ui/spinner"

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
/** A field as people read it. A date that is no date stays as it was written. */
const say = (field: FormContactField, value: string) => (field.kind === "date" && /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value)) ? day.format(new Date(value)) : value)

/** One person: what you know about them, and everything that happened between you. */
function ParleyPersonScreen({ person, groups, fields, events, forms = [], nameOf, hrefOf, backHref, onNavigate, onSave, onDelete, onSend, onRetry }: {
  person: FormContact
  groups: FormContactGroup[]
  fields: FormContactField[]
  /** Leave it out while it loads. */
  events?: FormContactEvent[] | "failed"
  /** The forms that are open, to send one. */
  forms?: { id: string; name: string }[]
  /** The name of its form, or of the automation that sent an email. */
  nameOf: (event: FormContactEvent) => string
  hrefOf: (event: FormContactEvent) => string
  backHref: string
  onNavigate: (href: string) => void
  onSave: (person: ParleyPerson) => SaveAnswer
  onDelete: () => SaveAnswer
  onSend: (formId: string, emails: string[], note: string) => SaveAnswer
  onRetry?: () => void
}) {
  const [open, setOpen] = React.useState<"edit" | "send" | "delete">()
  const root = React.useRef<HTMLElement>(null)
  useKeepFocus(root)
  const dialog = (name: typeof open) => ({ open: open === name, onOpenChange: (next: boolean) => !next && setOpen(undefined) })
  const facts: [string, React.ReactNode][] = [
    ["Email", person.email],
    ["Phone", person.phone],
    ["Company", person.company],
    ...fields.map((field): [string, React.ReactNode] => [field.name, person.fields[field.id] && say(field, person.fields[field.id])]),
  ]
  const mine = groups.filter((group) => person.groups.includes(group.id))
  return (
    <main ref={root} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 gap-6 px-4 pt-6 pb-14 md:px-8 md:pt-8">
        <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)} className="flex w-fit items-center gap-2 rounded-[8px] py-1 pe-2 text-ink-2 hover:text-ink focus-ring [&_svg]:size-4">
          <ArrowLeftIcon aria-hidden />
          Contacts
        </a>
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <ParleyAvatar name={callName(person)} size="lg" />
          <div className="min-w-0 flex-1 basis-52">
            <h1 className="text-[26px] leading-9 font-medium tracking-[-0.02em] wrap-anywhere">{callName(person)}</h1>
            {mine.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {mine.map((group) => (
                  <ParleyTag key={group.id}>{group.name}</ParleyTag>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ParleyMenu>
              <ParleyMenuTrigger asChild>
                <ParleyIconButton label="More" kind="outline">
                  <MoreIcon />
                </ParleyIconButton>
              </ParleyMenuTrigger>
              <ParleyMenuContent align="end">
                <ParleyMenuItem onSelect={() => setOpen("delete")} className="text-danger-ink">
                  <TrashIcon />
                  Delete this person
                </ParleyMenuItem>
              </ParleyMenuContent>
            </ParleyMenu>
            <ParleyButton onClick={() => setOpen("send")}>
              <SendIcon />
              Send a form
            </ParleyButton>
          </div>
        </header>
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
          <section aria-label="About this person" className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-(--card-radius) border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold">About</h2>
              <ParleyButton kind="outline" size="sm" onClick={() => setOpen("edit")}>
                <PencilIcon />
                Change
              </ParleyButton>
            </div>
            <dl className="grid gap-3">
              {facts.map(([name, value]) => (
                <div key={name} className="min-w-0">
                  <dt className="text-[13px] text-ink-2">{name}</dt>
                  <dd className="wrap-anywhere">{value || <span className="text-ink-2">Not known</span>}</dd>
                </div>
              ))}
              {person.note && (
                <div className="min-w-0">
                  <dt className="text-[13px] text-ink-2">Note</dt>
                  <dd className="wrap-anywhere whitespace-pre-line">{person.note}</dd>
                </div>
              )}
            </dl>
            <div className="border-t border-line">
              <ParleySettingSwitch title="Send them forms" hint="Turn it off when they ask for no more emails." value={!person.quiet} onSave={(on) => onSave({ ...person, quiet: !on })} />
            </div>
          </section>
          <section aria-label="What happened" className="grid grid-cols-[minmax(0,1fr)] gap-4">
            <h2 className="text-[15px] font-semibold">What happened</h2>
            {events === undefined ? (
              <Spinner className="my-8 size-5" label="Loading" />
            ) : events === "failed" ? (
              <div className="grid justify-items-start gap-3">
                <p role="alert">This did not load.</p>
                {onRetry && <ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}
              </div>
            ) : (
              <ParleyPersonTimeline events={events} addedAt={person.addedAt} from={person.from} nameOf={nameOf} hrefOf={hrefOf} onNavigate={onNavigate} />
            )}
          </section>
        </div>
      </div>
      <ParleyPersonDialog {...dialog("edit")} person={person} groups={groups} fields={fields} onSave={onSave} />
      <ParleySendForm {...dialog("send")} people={[person]} forms={forms} onSend={onSend} />
      <ParleyConfirm {...dialog("delete")} title={`Delete ${callName(person)}?`} description="They leave your contacts and every group. What they answered stays in the forms." action="Delete" onConfirm={onDelete} />
    </main>
  )
}

export { ParleyPersonScreen }

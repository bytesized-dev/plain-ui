"use client"

import * as React from "react"

import { newLandingItem, newLandingSection, sayLanding, type FormLandingContent, type FormLandingKind, type FormLandingSection } from "@/lib/form-landing"
import { cn } from "@/lib/utils"
import { ArrowDownIcon } from "@/components/icons/arrow-down"
import { ArrowUpIcon } from "@/components/icons/arrow-up"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { CircleHelpIcon } from "@/components/icons/circle-help"
import { FileTextIcon } from "@/components/icons/file-text"
import { ImageIcon } from "@/components/icons/image"
import { LayoutIcon } from "@/components/icons/layout"
import { ListChecksIcon } from "@/components/icons/list-checks"
import { PlusIcon } from "@/components/icons/plus"
import { QuoteIcon } from "@/components/icons/quote"
import { StarIcon } from "@/components/icons/star"
import { TrashIcon } from "@/components/icons/trash"
import { XIcon } from "@/components/icons/x"
import { ParleyPictures, type ParleyUpload } from "@/components/parley/blocks/pictures"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyMenu, ParleyMenuContent, ParleyMenuItem, ParleyMenuTrigger } from "@/components/parley/ui/menu"
import { Popover, PopoverTrigger } from "@/components/ui/popover"

const KINDS: { kind: FormLandingKind; label: string; icon: React.ReactNode }[] = [
  { kind: "top", label: "Title and picture", icon: <LayoutIcon /> },
  { kind: "points", label: "Points", icon: <StarIcon /> },
  { kind: "words", label: "Text", icon: <FileTextIcon /> },
  { kind: "picture", label: "Picture", icon: <ImageIcon /> },
  { kind: "quote", label: "Quote", icon: <QuoteIcon /> },
  { kind: "questions", label: "Questions and answers", icon: <CircleHelpIcon /> },
  { kind: "form", label: "The form", icon: <ListChecksIcon /> },
]
const MOST = 9

/** The parts of a page in their order. The open one shows its fields, and each can move, go, or get another after it. */
function ParleyLandingEditor({ content, open, onOpen, issues = [], onChange, onUpload }: { /** Keeps a picture, and answers its address. */ onUpload?: ParleyUpload; content: FormLandingContent; /** The id of the part that shows its fields. */ open?: string; onOpen: (id: string | undefined) => void; issues?: { about: string; text: string }[]; /** `key` is the same while someone goes on with one field. */ onChange: (content: FormLandingContent, key?: string) => void }) {
  const { sections } = content
  const list = React.useRef<HTMLUListElement>(null)
  const kinds = KINDS.filter((one) => one.kind !== "form" || !sections.some((section) => section.kind === "form"))
  const put = (next: FormLandingSection[]) => onChange({ ...content, sections: next })

  function add(kind: FormLandingKind) {
    const made = newLandingSection(kind)
    /* After the one that is open, or at the end. */
    const at = sections.findIndex((one) => one.id === open)
    put(sections.toSpliced(at < 0 ? sections.length : at + 1, 0, made))
    onOpen(made.id)
  }
  function remove(at: number) {
    put(sections.toSpliced(at, 1))
    onOpen(undefined)
    /* The button that did it is gone, so the keyboard goes on from the part before it. */
    list.current?.querySelectorAll<HTMLElement>("[data-part]")[Math.max(0, at - 1)]?.focus()
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <ul ref={list} aria-label="Parts of the page" className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {sections.map((section, n) => {
          const { label, icon } = KINDS.find((one) => one.kind === section.kind)!
          const isOpen = open === section.id
          const issue = issues.find((one) => one.about === section.id)?.text
          return (
            <li key={section.id} className={cn("rounded-[14px] border bg-surface", isOpen ? "border-line-strong" : "border-line")}>
              <button type="button" data-part={section.id} aria-expanded={isOpen} onClick={() => onOpen(isOpen ? undefined : section.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] p-3 text-start focus-ring-inset">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-(--tint) text-(--tint-ink) [&_svg]:size-4">{icon}</span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block text-[12.5px] text-ink-2">{label}</span>
                  <span className="block truncate font-medium">{sayLanding(section)}</span>
                  {issue && <span className="block text-[13px] text-danger-ink">{issue}</span>}
                </span>
                <ChevronDownIcon aria-hidden play="none" className={cn("size-4 shrink-0 text-ink-2 transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-3 pb-3">
                  <Fields section={section} onUpload={onUpload} onEdit={(change, key) => onChange({ ...content, sections: sections.with(n, { ...section, ...change } as FormLandingSection) }, `${section.id} ${key}`)} />
                  <div className="flex items-center gap-1 border-t border-line pt-2">
                    <ParleyIconButton label="Move up" size="sm" aria-disabled={n === 0 || undefined} className="aria-disabled:opacity-40" onClick={() => n > 0 && put(sections.toSpliced(n, 1).toSpliced(n - 1, 0, section))}><ArrowUpIcon /></ParleyIconButton>
                    <ParleyIconButton label="Move down" size="sm" aria-disabled={n === sections.length - 1 || undefined} className="aria-disabled:opacity-40" onClick={() => n < sections.length - 1 && put(sections.toSpliced(n, 1).toSpliced(n + 1, 0, section))}><ArrowDownIcon /></ParleyIconButton>
                    <ParleyButton kind="quiet" size="sm" className="ms-auto text-danger-ink" onClick={() => remove(n)}><TrashIcon />Take it out</ParleyButton>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <ParleyMenu>
        <ParleyMenuTrigger asChild>
          <ParleyButton kind="outline" className="w-fit"><PlusIcon />Add a part</ParleyButton>
        </ParleyMenuTrigger>
        <ParleyMenuContent>
          {kinds.map((one) => <ParleyMenuItem key={one.kind} onSelect={() => add(one.kind)}>{one.icon}{one.label}</ParleyMenuItem>)}
        </ParleyMenuContent>
      </ParleyMenu>
      <ParleyField label="Small line at the end" placeholder="Your name and address" maxLength={160} value={content.foot ?? ""} onChange={(event) => onChange({ ...content, foot: event.target.value || undefined }, "foot")} />
    </div>
  )
}

type Edit = (change: Record<string, unknown>, key: string) => void

function Fields({ section, onEdit, onUpload }: { onUpload?: ParleyUpload; section: FormLandingSection; onEdit: Edit }) {
  const line = (name: string, label: string, value: string | undefined, maxLength: number, placeholder?: string) => <ParleyField label={label} maxLength={maxLength} placeholder={placeholder} value={value ?? ""} onChange={(event) => onEdit({ [name]: event.target.value }, name)} />
  const area = (label: string, value: string | undefined, maxLength = 1500) => <ParleyTextArea label={label} maxLength={maxLength} value={value ?? ""} onChange={(event) => onEdit({ text: event.target.value }, "text")} />
  switch (section.kind) {
    case "top":
      return (
        <>
          {line("title", "Title", section.title, 90)}
          {area("Text", section.text, 400)}
          {line("button", "Words on the button", section.button, 40, "No button")}
          <Picture onUpload={onUpload} picture={section.picture} alt={section.alt} optional onEdit={onEdit} />
        </>
      )
    case "words":
      return <>{line("title", "Title", section.title, 90)}{area("Text", section.text, 4000)}</>
    case "quote":
      return <>{area("What they said", section.text, 400)}{line("by", "Who said it", section.by, 90)}<p className="text-[13px] text-ink-2">Only quote someone who said it, and who lets you.</p></>
    case "picture":
      return <><Picture onUpload={onUpload} picture={section.picture} alt={section.alt} onEdit={onEdit} />{line("text", "Words under it", section.text, 160)}</>
    case "form":
      return <>{line("title", "Title", section.title, 90)}{area("Text", section.text, 400)}</>
    default:
      return <>{line("title", "Title", section.title, 90)}<Items section={section} onEdit={onEdit} /></>
  }
}

function Picture({ picture, alt, optional = false, onEdit, onUpload }: { onUpload?: ParleyUpload; picture?: string; alt?: string; optional?: boolean; onEdit: Edit }) {
  const pick = React.useRef<HTMLButtonElement>(null)
  return (
    <div className="grid gap-3">
      <div role="group" aria-label="Picture" className="flex flex-wrap items-center gap-2">
        {picture && <span className={cn("block h-12 w-16 shrink-0 overflow-hidden rounded-[9px]", lostBox)}><ParleyArt src={picture} /></span>}
        <Popover>
          <PopoverTrigger asChild>
            <ParleyButton ref={pick} kind="outline" size="sm">{picture ? "Change the picture" : "Add a picture"}</ParleyButton>
          </PopoverTrigger>
          <ParleyPictures onUpload={onUpload} value={picture} onValueChange={(next) => onEdit({ picture: next }, "picture")} />
        </Popover>
        {picture && optional && (
          <ParleyIconButton
            label="Take the picture out"
            size="sm"
            onClick={() => {
              onEdit({ picture: undefined, alt: undefined }, "picture")
              pick.current?.focus()
            }}
          >
            <XIcon />
          </ParleyIconButton>
        )}
      </div>
      {picture && <ParleyField label="What it shows" hint={optional ? "For someone who can't see it. Leave it empty when it only decorates." : "For someone who can't see it."} maxLength={160} value={alt ?? ""} onChange={(event) => onEdit({ alt: event.target.value }, "alt")} />}
    </div>
  )
}

function Items({ section, onEdit }: { section: Extract<FormLandingSection, { items: unknown }>; onEdit: Edit }) {
  const { items, kind } = section
  const root = React.useRef<HTMLDivElement>(null)
  /* The new one gets the cursor once it is there. */
  const fresh = React.useRef(false)
  React.useEffect(() => {
    if (!fresh.current) return
    fresh.current = false
    ;[...root.current!.querySelectorAll<HTMLInputElement>("input")].at(-1)?.focus()
  }, [items.length])
  const [one, other] = kind === "points" ? ["Point", "Text"] : ["Question", "Answer"]
  const set = (n: number, change: Partial<(typeof items)[number]>, key: string) => onEdit({ items: items.with(n, { ...items[n], ...change }) }, `${items[n].id} ${key}`)
  return (
    <div ref={root} className="grid gap-4">
      {items.map((item, n) => (
        <fieldset key={item.id} className="relative grid gap-2.5 border-t border-line pt-3">
          <legend className="sr-only">{`${one} ${n + 1}`}</legend>
          <ParleyField label={`${one} ${n + 1}`} maxLength={120} value={item.title} onChange={(event) => set(n, { title: event.target.value }, "title")} />
          <ParleyTextArea label={other} maxLength={800} inputClassName="min-h-16" value={item.text ?? ""} onChange={(event) => set(n, { text: event.target.value }, "text")} />
          {items.length > 1 && (
            <ParleyIconButton
              label={`Take out ${one.toLowerCase()} ${n + 1}`}
              size="sm"
              className="absolute end-0 top-1.5 size-7"
              onClick={() => {
                onEdit({ items: items.toSpliced(n, 1) }, "items")
                root.current?.querySelectorAll<HTMLInputElement>("input")[Math.max(0, n - 1)]?.focus()
              }}
            >
              <XIcon />
            </ParleyIconButton>
          )}
        </fieldset>
      ))}
      {items.length < MOST && (
        <ParleyButton
          kind="tint"
          size="sm"
          className="w-fit"
          onClick={() => {
            fresh.current = true
            onEdit({ items: [...items, newLandingItem()] }, "items")
          }}
        >
          <PlusIcon />
          {kind === "points" ? "Another point" : "Another question"}
        </ParleyButton>
      )}
    </div>
  )
}

export { ParleyLandingEditor }

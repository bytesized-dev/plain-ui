import * as React from "react"

import type { FormKind } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { AlignLeftIcon } from "@/components/icons/align-left"
import { CalendarIcon } from "@/components/icons/calendar"
import { CalendarCheckIcon } from "@/components/icons/calendar-check"
import { ChevronsUpDownIcon } from "@/components/icons/chevrons-up-down"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { CreditCardIcon } from "@/components/icons/credit-card"
import { FileUpIcon } from "@/components/icons/file-up"
import { GaugeIcon } from "@/components/icons/gauge"
import { GridIcon } from "@/components/icons/grid"
import { HashIcon } from "@/components/icons/hash"
import { IdCardIcon } from "@/components/icons/id-card"
import { ImageIcon } from "@/components/icons/image"
import { LinkIcon } from "@/components/icons/link"
import { ListChecksIcon } from "@/components/icons/list-checks"
import { ListOrderedIcon } from "@/components/icons/list-ordered"
import { MailIcon } from "@/components/icons/mail"
import { MapPinIcon } from "@/components/icons/map-pin"
import { MicIcon } from "@/components/icons/mic"
import { PencilIcon } from "@/components/icons/pencil"
import { PhoneIcon } from "@/components/icons/phone"
import { QuoteIcon } from "@/components/icons/quote"
import { ShieldIcon } from "@/components/icons/shield"
import { SlidersIcon } from "@/components/icons/sliders"
import { StarIcon } from "@/components/icons/star"
import { ThumbsUpIcon } from "@/components/icons/thumbs-up"
import { TypeIcon } from "@/components/icons/type"
import { VideoIcon } from "@/components/icons/video"

type Icon = React.ComponentType<{ className?: string; play?: "none" }>
type ParleyKindInfo = { kind: FormKind; label: string; hint: string; words: string; Icon: Icon }

/* The kinds of question, in the groups the list shows them in. Each group has a colour, so a long form is quick to read. */
const PARLEY_KINDS: { title: string; tone: string; kinds: ParleyKindInfo[] }[] = [
  {
    title: "Write",
    tone: "bg-(--kind-write) text-(--kind-write-ink)",
    kinds: [
      { kind: "text", label: "Short text", hint: "A name or a few words", words: "line input name", Icon: TypeIcon },
      { kind: "long", label: "Long text", hint: "A few sentences", words: "paragraph textarea comment", Icon: AlignLeftIcon },
      { kind: "number", label: "Number", hint: "With a lowest and a highest", words: "amount quantity age", Icon: HashIcon },
      { kind: "date", label: "Date", hint: "A day, from a calendar", words: "day calendar when birthday", Icon: CalendarIcon },
    ],
  },
  {
    title: "Pick",
    tone: "bg-(--kind-pick) text-(--kind-pick-ink)",
    kinds: [
      { kind: "choice", label: "Choices", hint: "One, or more than one", words: "multiple select radio checkbox option", Icon: ListChecksIcon },
      { kind: "picture", label: "Pictures", hint: "Pick what looks right", words: "image photo choice", Icon: ImageIcon },
      { kind: "dropdown", label: "Long list", hint: "Opens to pick from many", words: "dropdown select menu country", Icon: ChevronsUpDownIcon },
      { kind: "yesno", label: "Yes or no", hint: "Two answers, one press", words: "boolean true false", Icon: ThumbsUpIcon },
      { kind: "tick", label: "One box", hint: "A box to tick, or to leave", words: "checkbox single confirm", Icon: CircleCheckIcon },
      { kind: "consent", label: "Agreement", hint: "They say yes to your terms", words: "legal consent terms gdpr privacy", Icon: ShieldIcon },
    ],
  },
  {
    title: "Rate",
    tone: "bg-(--kind-rate) text-(--kind-rate-ink)",
    kinds: [
      { kind: "rating", label: "Stars", hint: "Three to ten of them", words: "rating review", Icon: StarIcon },
      { kind: "scale", label: "Scale", hint: "From 0 to 10, or shorter", words: "opinion likely recommend number satisfaction", Icon: GaugeIcon },
      { kind: "slider", label: "Slider", hint: "Slides from low to high", words: "range budget amount drag", Icon: SlidersIcon },
      { kind: "rank", label: "Order", hint: "What matters most, first", words: "ranking sort priority", Icon: ListOrderedIcon },
      { kind: "grid", label: "Grid", hint: "The same answer for each line", words: "matrix table likert", Icon: GridIcon },
    ],
  },
  {
    title: "Reach",
    tone: "bg-(--kind-reach) text-(--kind-reach-ink)",
    kinds: [
      { kind: "contact", label: "Contact", hint: "Name, email and more at once", words: "lead person details", Icon: IdCardIcon },
      { kind: "email", label: "Email", hint: "Checked before they go on", words: "mail address", Icon: MailIcon },
      { kind: "phone", label: "Phone", hint: "With the number keys", words: "telephone mobile", Icon: PhoneIcon },
      { kind: "address", label: "Address", hint: "Street, city and country", words: "location shipping", Icon: MapPinIcon },
      { kind: "link", label: "Link", hint: "A website or a profile", words: "url website", Icon: LinkIcon },
      { kind: "file", label: "File", hint: "A photo or a document", words: "upload attachment", Icon: FileUpIcon },
    ],
  },
  {
    title: "Say and show",
    tone: "bg-(--kind-show) text-(--kind-show-ink)",
    kinds: [
      { kind: "voice", label: "Voice", hint: "They say it, up to two minutes", words: "audio record microphone speak", Icon: MicIcon },
      { kind: "video", label: "Video", hint: "They show it with their camera", words: "record camera film", Icon: VideoIcon },
    ],
  },
  {
    title: "Agree and pay",
    tone: "bg-(--kind-pay) text-(--kind-pay-ink)",
    kinds: [
      { kind: "signature", label: "Signature", hint: "Drawn, or typed as a name", words: "sign contract waiver", Icon: PencilIcon },
      { kind: "payment", label: "Payment", hint: "A price, paid by card", words: "pay card money checkout deposit", Icon: CreditCardIcon },
      { kind: "booking", label: "Booking", hint: "They pick a time that is free", words: "appointment calendar meeting schedule time slot", Icon: CalendarCheckIcon },
    ],
  },
  { title: "Tell", tone: "bg-fill text-ink-2", kinds: [{ kind: "statement", label: "Only words", hint: "Something to read, no answer", words: "statement text information", Icon: QuoteIcon }] },
]

const byKind = new Map(PARLEY_KINDS.flatMap((group) => group.kinds).map((info) => [info.kind, info]))
const toneOf = new Map(PARLEY_KINDS.flatMap(({ kinds, tone }) => kinds.map((info) => [info.kind, tone])))
const kindInfo = (kind: FormKind) => byKind.get(kind)!

/** The icon of a kind of question, on a small tile in the colour of its group. With a number it is wider, and has both. */
function ParleyKind({ kind, number, className }: { kind: FormKind; /** Its place in the form. */ number?: number; className?: string }) {
  const { Icon } = kindInfo(kind)
  return (
    <span aria-hidden className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-[8px]", toneOf.get(kind), number !== undefined && "w-12 justify-between px-2 text-[13px] font-medium tabular-nums", className)}>
      <Icon play="none" className="size-4" />
      {number}
    </span>
  )
}

export { kindInfo, PARLEY_KINDS, ParleyKind, type ParleyKindInfo }

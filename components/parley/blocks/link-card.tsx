"use client"

import * as React from "react"

import type { FormCard, FormContent } from "@/lib/form-model"
import { cardOf } from "@/lib/form-share"
import { cn } from "@/lib/utils"
import { XIcon } from "@/components/icons/x"
import { ParleyPictures, type ParleyUpload } from "@/components/parley/blocks/pictures"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleySwitchRow } from "@/components/parley/ui/switch-row"
import { Popover, PopoverTrigger } from "@/components/ui/popover"

/** Writes what a chat, a post or a search result shows for the link, and draws the three beside it. */
function ParleyLinkCard({ name, content, link, card = {}, onChange, onUpload, className }: { /** Keeps a picture, and answers its address. */ onUpload?: ParleyUpload; /** The name of the form. */ name: string; /** What people see. It fills the parts you leave empty. */ content: FormContent; link: string; card?: FormCard; onChange: (card: FormCard) => void; className?: string }) {
  const ours = cardOf(name, content)
  const shown = cardOf(name, content, card)
  const pick = React.useRef<HTMLButtonElement>(null)
  const host = link.replace(/^https?:\/\//, "").replace(/\/.*$/, "")
  const edit = (part: Partial<FormCard>) => onChange({ ...card, ...part })

  const words = (lines: string) => (
    <span className="grid gap-0.5 p-3.5 leading-snug">
      <span className="text-[12.5px] text-ink-2">{host}</span>
      <span className="line-clamp-2 font-medium wrap-anywhere">{shown.title}</span>
      <span className={cn("text-[13.5px] text-ink-2 wrap-anywhere", lines)}>{shown.text}</span>
    </span>
  )

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <ParleyField label="Title" maxLength={70} aside={`${70 - (card.title ?? "").length} left`} placeholder={ours.title} hint="Empty: the first words that people see." value={card.title ?? ""} onChange={(event) => edit({ title: event.target.value || undefined })} />
        <ParleyTextArea label="Text" maxLength={160} aside={`${160 - (card.text ?? "").length} left`} placeholder={ours.text} value={card.text ?? ""} onChange={(event) => edit({ text: event.target.value || undefined })} />
        <div role="group" aria-label="Picture" className="grid justify-items-start gap-2">
          <p className="text-[13.5px] font-medium">Picture</p>
          <div className="flex flex-wrap items-center gap-3">
            {shown.picture && <span className={cn("block h-14 w-24 shrink-0 overflow-hidden rounded-[10px]", lostBox)}><ParleyArt src={shown.picture} /></span>}
            <Popover>
              <PopoverTrigger asChild>
                <ParleyButton ref={pick} kind="outline">{shown.picture ? "Change it" : "Add a picture"}</ParleyButton>
              </PopoverTrigger>
              <ParleyPictures onUpload={onUpload} value={card.picture} onValueChange={(picture) => edit({ picture })} />
            </Popover>
            {card.picture && (
              <ParleyButton
                kind="quiet"
                onClick={() => {
                  edit({ picture: undefined })
                  pick.current?.focus()
                }}
              >
                <XIcon />
                {ours.picture ? "Use the one of the form" : "Take it out"}
              </ParleyButton>
            )}
          </div>
          <p className="text-[13px] text-ink-2">1200 by 630 pixels fits everywhere.</p>
        </div>
        <ParleySwitchRow label="Let search engines list it" hint="Off: only people with the link find it." checked={shown.listed} onCheckedChange={(listed) => edit({ listed })} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-(--card-radius) bg-canvas p-4 sm:p-5">
        <figure className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <figcaption className="text-[13px] text-ink-2">In a chat</figcaption>
          <div className="w-full max-w-72 justify-self-end overflow-hidden rounded-[18px] rounded-ee-[5px] bg-(--tint)">
            {shown.picture && <span className={cn("block aspect-[1.91]", lostBox)}><ParleyArt src={shown.picture} /></span>}
            {words("line-clamp-1")}
          </div>
        </figure>
        <figure className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <figcaption className="text-[13px] text-ink-2">In a post</figcaption>
          <div className="overflow-hidden rounded-[14px] border border-line bg-surface">
            {shown.picture && <span className={cn("block aspect-[1.91]", lostBox)}><ParleyArt src={shown.picture} /></span>}
            {words("line-clamp-2")}
          </div>
        </figure>
        {shown.listed && (
          <figure className="grid grid-cols-[minmax(0,1fr)] gap-2">
            <figcaption className="text-[13px] text-ink-2">In a search</figcaption>
            <div className="grid gap-0.5 rounded-[14px] border border-line bg-surface p-3.5 leading-snug">
              <span className="truncate text-[12.5px] text-ink-2">{link.replace(/^https?:\/\//, "")}</span>
              <span className="truncate text-[17px] text-(--tint-ink)">{shown.title}</span>
              <span className="line-clamp-2 text-[13.5px] text-ink-2 wrap-anywhere">{shown.text}</span>
            </div>
          </figure>
        )}
      </div>
    </div>
  )
}

export { ParleyLinkCard }

"use client"

import * as React from "react"

import { cardOf } from "@/lib/form-share"
import { mailOf } from "@/lib/form-mail"
import type { FormSource } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ParleyLinkCode } from "@/components/parley/blocks/share-link"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleySources } from "@/components/parley/blocks/sources"
import { contentOf, formOf } from "@/components/parley/site/sample"
import { ParleyArt } from "@/components/parley/ui/art"

const LINK = "https://forms.fernhill.example/spring-class"

/* The same form in the place they picked. */
function Place({ id, title }: { id: string; title: string }) {
  const form = React.useMemo(() => contentOf("spring"), [])
  const record = formOf("spring")
  const card = cardOf(record.name, record.draft)
  return (
    <div key={id} className="relative grid min-h-[760px] animate-in duration-500 fade-in-0 motion-reduce:animate-none">
      <h2 className="sr-only">{title}</h2>
      {id === "door" && (
        <>
          <div className="absolute inset-0"><ParleyArt src="/samples/parley/jars.webp" /></div>
          <div className="relative m-auto w-[340px] max-w-[calc(100%-2rem)] bg-[#fdfbf5] p-8 text-[#26381f] shadow-[0_24px_60px_-10px_rgb(0_0_0/0.6)]">
            <p className="[font-family:'Bricolage_Grotesque_Variable',sans-serif] text-[44px] leading-[0.98] font-medium tracking-[-0.035em]">Spring classes</p>
            <p className="mt-3 text-[17px] leading-snug">Twelve places. Point your phone here to save one.</p>
            <ParleyLinkCode link={LINK} name="Spring class" className="mt-6 [&_button]:text-[#26381f] [&_button:hover]:bg-[#26381f]/10 [&>*:first-child]:size-69 [&>*:first-child]:border-0" />
          </div>
        </>
      )}
      {id === "chat" && (
        <div className="m-auto grid w-[420px] max-w-[calc(100%-2rem)] gap-2.5 py-14 text-[17px]">
          <p className="w-fit max-w-[85%] rounded-[20px] rounded-es-[6px] bg-surface px-4.5 py-3">Are there any classes left in spring?</p>
          <div className="ms-auto w-[88%] overflow-hidden rounded-[20px] rounded-ee-[6px] bg-brand text-brand-ink">
            <div className="aspect-[1.7]"><ParleyArt src={card.picture!} /></div>
            <div className="px-4.5 pt-3.5 pb-4">
              <p className="font-semibold">{card.title}</p>
              <p className="mt-0.5 text-[15px] leading-snug">{card.text}</p>
              <p className="mt-2 text-[15px] underline underline-offset-2">{LINK.slice(8)}</p>
            </div>
          </div>
          <p className="ms-auto w-fit max-w-[85%] rounded-[20px] rounded-ee-[6px] bg-brand px-4.5 py-3 text-brand-ink">Four places on Saturday!</p>
          <p className="w-fit rounded-[20px] rounded-es-[6px] bg-surface px-4.5 py-3">Done, that took me a minute</p>
        </div>
      )}
      {id === "mail" && (
        <div className="m-auto w-[600px] max-w-[calc(100%-2rem)] py-14">
          <ParleyMailPreview mail={{ ...mailOf({ kind: "news", content: form, name: record.name, by: "Fernhill Studio", owner: "ada@example.com" })!, subject: "The spring classes are open", text: "Hi Ada,\n\nYou asked us to tell you first. There are twelve places in each class, and Saturdays go fast.", rows: [], button: { label: "Save a place", link: LINK } }} />
        </div>
      )}
      {id === "page" && (
        <div className={cn("m-auto my-8 flex h-[700px] w-[1040px] max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-[18px] bg-[#fbf9f4] text-[#26381f] shadow-(--elev-pop) md:my-10")}>
          <div aria-hidden className="flex items-center justify-between gap-6 px-7 py-5 text-[15px]">
            <span className="text-[18px] font-semibold">Fernhill Studio</span>
            <span className="flex gap-5 max-sm:hidden"><span>Shop</span><span className="underline underline-offset-4">Classes</span><span>Visit</span></span>
          </div>
          <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <div className="p-7 max-md:pt-0">
              <p className="text-[34px] leading-[1.05] font-medium tracking-[-0.025em]">Learn to throw this spring</p>
              <p className="mt-3 text-[16px] leading-relaxed">Four weeks, small groups, and everything you make comes home with you.</p>
            </div>
            <div className="min-h-0 md:pe-7 md:pb-7"><ParleyPlayer content={{ ...form, theme: { ...form.theme, picture: undefined } }} trial className="md:rounded-[16px] [&_[data-scroll]]:overscroll-auto" /></div>
          </div>
        </div>
      )}
    </div>
  )
}

const FROM: FormSource[] = [
  { id: "s1", name: "Newsletter", key: "newsletter", views: 64, answers: 21 },
  { id: "s2", name: "Code on the shop door", key: "shop-door", views: 38, answers: 9 },
  { id: "s3", name: "Classes page", key: "classes", views: 71, answers: 17 },
]
function Sources() {
  const [sources, setSources] = React.useState(FROM)
  return <ParleySources sources={sources} link={LINK} onChange={(next) => void setSources(next)} />
}

export { Place, Sources }

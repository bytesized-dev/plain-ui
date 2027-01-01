"use client"

import * as React from "react"

import { cardOf } from "@/lib/form-share"
import { mailOf } from "@/lib/form-mail"
import type { FormTheme } from "@/lib/form-model"
import { ParleyMailPreview } from "@/components/parley/blocks/mail-preview"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleyThemeFields } from "@/components/parley/blocks/theme-fields"
import { SiteApp, SitePhone } from "@/components/parley/site/parts"
import { contentOf, formOf } from "@/components/parley/site/sample"
import { ParleyArt } from "@/components/parley/ui/art"

/* The form, the card of its link and the email after it, all from the same theme. */
function Everywhere({ theme }: { theme: FormTheme }) {
  const form = React.useMemo(() => ({ ...contentOf("spring"), theme }), [theme])
  const record = formOf("spring")
  const card = cardOf(record.name, { ...form, welcome: record.draft.welcome, theme: { ...theme, picture: theme.picture ?? "/samples/parley/wheel.webp" } })
  const mail = mailOf({ kind: "thanks", mail: { ...record.settings.mails!.thanks!, answers: false }, content: form, name: record.name, by: "Fernhill Studio", owner: "jo@example.com", answer: { values: { who: { first: "Ada", last: "Costa", email: "ada@example.com" } }, hidden: {} } })!
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[330px_minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
      <SitePhone role="group" aria-label="The form on a phone" className="max-lg:mx-auto"><ParleyPlayer key={theme.id} content={form} trial /></SitePhone>
      <div role="group" aria-label="The link, in a chat">
        <div className="overflow-hidden rounded-[18px] bg-white text-[#1d1a1e] shadow-[0_16px_40px_-14px_rgb(0_0_0/0.4)]">
          <div className="aspect-[1.9]"><ParleyArt src={card.picture!} /></div>
          <div className="p-5">
            <p className="text-[18px] font-semibold">{card.title}</p>
            <p className="mt-1 text-[15px] text-[#5b555d]">{card.text}</p>
          </div>
        </div>
      </div>
      <div role="group" aria-label="The email, after they answer" className="min-w-0">
        <SiteApp><ParleyMailPreview mail={mail} /></SiteApp>
      </div>
    </div>
  )
}

function OwnLook({ start, swatches }: { start: FormTheme; swatches: string[] }) {
  const [theme, setTheme] = React.useState(start)
  const form = React.useMemo(() => ({ ...contentOf("spring"), theme }), [theme])
  return (
    <div className="grid overflow-hidden rounded-[28px] border border-line lg:grid-cols-[360px_minmax(0,1fr)]">
      <div tabIndex={0} role="group" aria-label="The parts of the look" className="bg-page p-6 focus-ring-inset lg:h-[760px] lg:overflow-y-auto"><ParleyThemeFields theme={theme} onEdit={(change) => setTheme((now) => ({ ...now, ...change }))} swatches={swatches} name="Your studio" /></div>
      <div className="h-[700px] lg:h-[760px] [&_[data-scroll]]:overscroll-auto"><ParleyPlayer content={form} trial /></div>
    </div>
  )
}

export { Everywhere, OwnLook }

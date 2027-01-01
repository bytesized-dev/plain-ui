"use client"

import * as React from "react"

import { later } from "@/lib/later"
import { looksFrom } from "@/lib/form-kit"
import { cn } from "@/lib/utils"
import { THEMES } from "@/components/parley/app/themes"
import { room, SiteApp, SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"
import { themeStyle } from "@/components/parley/ui/theme"

/* What is heavy comes in a file of its own, after the page. */
const Everywhere = later(() => import("@/components/parley/site/looks-parts").then((file) => file.Everywhere))
const OwnLook = later(() => import("@/components/parley/site/looks-parts").then((file) => file.OwnLook))

const COLOURS = ["#c2410c", "#2f9e6e", "#1f5fd0", "#8a3fa8", "#e0a800", "#c2255c"]

function ParleySiteLooks() {
  const [visit, say] = useVisit()
  const theme = THEMES.find((one) => one.name === visit.looks) ?? THEMES[8]
  const [color, setColor] = React.useState(COLOURS[0])
  return (
    <>
      <SiteAsk page="looks" text="Pick one. This whole page puts it on.">
        {(titleId) => (
          <div role="radiogroup" aria-labelledby={titleId} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {THEMES.map((one) => (
              <label key={one.id} style={themeStyle(one)} className="relative flex aspect-[5/4] cursor-pointer flex-col justify-between overflow-hidden rounded-[18px] p-4 shadow-[inset_0_0_0_1px_var(--line)] has-checked:outline-3 has-checked:outline-offset-3 has-checked:outline-[#b87ccf] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-[#b87ccf]">
                <input type="radio" name="look" checked={visit.looks === one.name} onChange={() => say("looks", one.name)} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />
                <span aria-hidden className="text-[38px] leading-none font-medium">Hi!</span>
                <span className="flex items-center justify-between text-[15px]">
                  {one.name}
                  <span aria-hidden className="size-5 rounded-(--corner) bg-(--button)" />
                </span>
              </label>
            ))}
          </div>
        )}
      </SiteAsk>

      <div style={{ ...themeStyle(theme), transition: "background-color 500ms" }} className="mt-16 md:mt-24">
        <div className={cn(room, "py-14 md:py-24")}>
          <h2 className="max-w-[16ch] text-[clamp(34px,5vw,72px)] leading-[1.04] font-medium tracking-[-0.025em] text-balance">One look, everywhere they meet you.</h2>
          <SiteNear className="mt-12 min-h-[1637px] md:min-h-[1783px] lg:min-h-[658px]"><Everywhere theme={theme} /></SiteNear>
        </div>
      </div>

      <SiteSection>
        <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-2">
          <div>
            <SiteTitle>Bring one colour.</SiteTitle>
            <SiteText className="mt-5">It makes three looks from it, and every word stays easy to read on each of them.</SiteText>
          </div>
          <div role="group" aria-label="Your colour" className="flex flex-wrap items-center gap-3 lg:justify-end">
            {COLOURS.map((one) => <button key={one} type="button" aria-label={`Colour ${one}`} aria-pressed={one === color} onClick={() => setColor(one)} style={{ background: one }} className="size-11 cursor-pointer rounded-full aria-pressed:outline-3 aria-pressed:outline-offset-3 aria-pressed:outline-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-(--focus)" />)}
            <label className="relative flex min-h-11 cursor-pointer items-center gap-3 rounded-full border border-line-field px-5 text-[16px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)">
              <span aria-hidden style={{ background: color }} className="size-5 rounded-full" />
              Your own
              <input type="color" value={color} onChange={(event) => setColor(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
            </label>
          </div>
        </div>
        <ul className="mt-12 grid overflow-hidden rounded-[28px] shadow-[inset_0_0_0_1px_var(--line)] md:grid-cols-3">
          {looksFrom(color, { font: "figtree", corners: "round" }).map((one) => (
            <li key={one.id} style={themeStyle(one)} className="flex min-h-[380px] flex-col justify-between gap-10 p-8 md:min-h-[480px] md:p-10">
              <p className="text-[34px] leading-[1.12] font-medium tracking-[-0.02em]">Will you come to the opening?</p>
              <div aria-hidden className="grid gap-2.5 text-[17px]">
                <span className="flex min-h-13 items-center rounded-(--corner) border-2 border-brand px-5 text-ink">I will be there</span>
                <span className="flex min-h-13 items-center rounded-(--corner) border border-line-field px-5 text-ink">Not this time</span>
                <span className="mt-3 inline-flex min-h-12 w-fit items-center rounded-(--corner) bg-(--button) px-6 font-semibold text-(--button-ink)">Send</span>
              </div>
            </li>
          ))}
        </ul>
      </SiteSection>

      <SiteSection>
        <SiteTitle className="max-w-[14ch]">Then change any part of it.</SiteTitle>
        <SiteNear className="mt-12 min-h-[1579px] lg:min-h-[760px]"><SiteApp><OwnLook key={theme.id} start={theme} swatches={COLOURS} /></SiteApp></SiteNear>
      </SiteSection>
      <SiteNext page="looks" />
    </>
  )
}

export { ParleySiteLooks }

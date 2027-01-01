"use client"

import * as React from "react"
import Link from "next/link"

import { later } from "@/lib/later"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { CheckIcon } from "@/components/icons/check"
import { THEMES } from "@/components/parley/app/themes"
import { signUp } from "@/components/parley/site/frame"
import { SITE_PAGES, sitePath } from "@/components/parley/site/pages"
import { bigButton, calm, room, SiteNear, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"
import { ParleyButton } from "@/components/parley/ui/button"
import { PARLEY_FONTS, themeStyle } from "@/components/parley/ui/theme"

const HomeStage = later(() => import("@/components/parley/site/home-stage").then((file) => file.HomeStage))
const LongPage = later(() => import("@/components/parley/site/home-more").then((file) => file.LongPage))
const Said = later(() => import("@/components/parley/site/home-more").then((file) => file.Said))

/* What people come for, and the form of the sample studio that shows it. */
const NEEDS = [
  { form: "clay", name: "A quiz for the shop" },
  { form: "workshop", name: "Feedback" },
  { form: "next", name: "A vote" },
  { form: "quiz", name: "A test" },
]

function ParleySiteHome() {
  const [at, setAt] = React.useState(0)
  const [touched, setTouched] = React.useState(false)
  return (
    <>
      <section className={cn(room, "pt-12 md:pt-16")}>
        <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_400px]">
          <SiteTitle as="h1" className="-ms-[0.055em] max-w-[9ch] text-[clamp(56px,10vw,148px)] leading-[0.92] tracking-[-0.05em]">Forms people finish.</SiteTitle>
          <div className="lg:pb-3">
            <SiteText className="md:text-[20px]">One question at a time, in your colours, on any screen. Write it here, send the link, read the answers.</SiteText>
            <ParleyButton asChild className={cn(bigButton, "mt-7")}><Link href={signUp}>Make a form</Link></ParleyButton>
          </div>
        </div>
        <div className="mt-12 mb-4 flex flex-wrap items-center gap-x-2 gap-y-2 md:mt-16">
          <h2 id="need" className="me-3 text-[17px] text-ink-2 max-sm:w-full">What do you need one for?</h2>
          <div role="radiogroup" aria-labelledby="need" className="flex flex-wrap gap-2">
            {NEEDS.map((one, n) => (
              <label key={one.form} className="relative flex min-h-11 cursor-pointer items-center rounded-[12px] border border-line-field px-4 text-[16px] hover:bg-hover has-checked:border-ink has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)">
                <input type="radio" name="need" checked={at === n} onChange={() => (setAt(n), setTouched(true))} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />
                {one.name}
              </label>
            ))}
          </div>
        </div>
      </section>
      <div className="px-2 md:px-[30px]">
        <SiteNear soon className="mx-auto max-w-[1500px] rounded-[28px] bg-fill max-xl:min-h-[1335px] lg:max-xl:min-h-[1494px] xl:min-h-[788px] min-[1440px]:min-h-[836px]">
          <HomeStage form={NEEDS[at].form} touched={touched} onTouch={() => setTouched(true)} onNext={() => setAt((at + 1) % NEEDS.length)} />
        </SiteNear>
      </div>
      <SiteSection>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2">
          <SiteTitle>Nobody likes a page of boxes.</SiteTitle>
          <SiteText className="self-end">Ask everything at once and people count the fields. Ask one thing and they just answer it. It is the same form, so try both.</SiteText>
        </div>
        <SiteNear className="mt-12 min-h-[760px]"><LongPage /></SiteNear>
      </SiteSection>
      <Worn />
      <SiteSection>
        <SiteTitle className="max-w-[16ch]">Then it tells you what they said.</SiteTitle>
        <SiteText className="mt-5">What a made-up pottery studio heard after its workshops. Nobody had to open a spreadsheet.</SiteText>
        <SiteNear className="mt-12 min-h-[814px]"><Said /></SiteNear>
      </SiteSection>
      <Asked />
    </>
  )
}

/* One question in every look. It changes by itself until someone picks one. */
function Worn() {
  const [at, setAt] = React.useState(THEMES.findIndex((one) => one.id === "signal"))
  const [picked, setPicked] = React.useState(false)
  const place = React.useRef<HTMLElement>(null)
  const theme = THEMES[at]
  React.useEffect(() => {
    if (picked || calm()) return
    let seen = false
    const watch = new IntersectionObserver(([one]) => void (seen = one.isIntersecting), { threshold: 0.4 })
    watch.observe(place.current!)
    const timer = window.setInterval(() => seen && !document.hidden && setAt((now) => (now + 1) % THEMES.length), 2200)
    return () => (window.clearInterval(timer), watch.disconnect())
  }, [picked])
  return (
    <section ref={place} style={{ ...themeStyle(theme), transition: "background-color 500ms, color 500ms" }} className="mt-28 md:mt-44">
      <div className={cn(room, "flex min-h-[680px] flex-col justify-between py-14 md:min-h-[820px] md:py-20")}>
        <h2 style={{ fontFamily: PARLEY_FONTS.find((one) => one.value === theme.font)?.family }} className="max-w-[13ch] text-[clamp(48px,9vw,136px)] leading-[0.98] font-medium tracking-[-0.03em] text-balance">Sounds like you. Looks like you.</h2>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <fieldset className="min-w-0">
            <legend className="sr-only">Look</legend>
            <div className="flex flex-wrap gap-2.5">
              {THEMES.map((one, n) => (
                <label key={one.id} title={one.name} style={{ background: one.page, color: one.ink, fontFamily: PARLEY_FONTS.find((font) => font.value === one.font)?.family }} className="relative grid size-13 cursor-pointer place-items-center rounded-[14px] text-[19px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_24%,transparent)] has-checked:outline-2 has-checked:outline-offset-3 has-checked:outline-(--ink) has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-(--focus)">
                  <input type="radio" name="worn" aria-label={one.name} checked={at === n} onChange={() => (setPicked(true), setAt(n))} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />
                  <span aria-hidden>Aa</span>
                </label>
              ))}
            </div>
          </fieldset>
          <Link href={sitePath("looks")} className="group flex min-h-11 items-center gap-2 rounded-[8px] text-[18px] font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--focus)">
            Start from your own colour
            <ArrowRightIcon aria-hidden play="none" className="size-4.5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* The website itself as an outline, with what this visitor answered. */
function Asked() {
  const [visit] = useVisit()
  const said = SITE_PAGES.filter((one) => visit[one.id]).length
  return (
    <SiteSection>
      <SiteTitle className="max-w-[17ch]">This website is a form too.</SiteTitle>
      <SiteText className="mt-5">{said ? `You answered ${said} of its nine questions. Each one changes its page.` : "Nine questions, one on each page. What you answer changes the page."}</SiteText>
      <ol className="mt-12 grid gap-x-16 md:grid-cols-2">
        {SITE_PAGES.map((one, n) => (
          <li key={one.id}>
            <Link href={sitePath(one.id)} className="group grid min-h-22 grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 rounded-[14px] py-4 -mx-3 px-3 hover:bg-hover focus-ring">
              <span aria-hidden className="text-[15px] font-semibold text-brand tabular-nums">{n + 1}</span>
              <span className="min-w-0">
                <span className="block text-[clamp(21px,2vw,28px)] leading-tight font-medium tracking-[-0.02em]">{one.ask}</span>
                {visit[one.id] && <span className="mt-1 block text-[15px] wrap-anywhere text-ink-2">You said: {visit[one.id]}</span>}
              </span>
              {visit[one.id] ? <CheckIcon aria-hidden play="none" className="size-5 text-brand" /> : <ArrowRightIcon aria-hidden play="none" className="size-5 text-ink-3 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />}
            </Link>
          </li>
        ))}
      </ol>
    </SiteSection>
  )
}

export { ParleySiteHome }

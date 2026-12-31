"use client"

import * as React from "react"

import type { FormLandingContent, FormLandingSection } from "@/lib/form-landing"
import type { FormTheme } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "@/components/icons/chevron-down"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyLogo } from "@/components/parley/ui/logo"
import { themeStyle } from "@/components/parley/ui/theme"

/* The page is measured by its own width, so it looks right in a small preview too. */
const button = "inline-flex min-h-12 w-fit cursor-pointer items-center justify-center rounded-(--corner) bg-(--button) px-6 py-2.5 text-center text-[17px] font-semibold text-(--button-ink) transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus)"
const heading = "text-[26px] leading-tight font-medium tracking-[-0.02em] text-balance @2xl:text-[34px]"

/** A page around a form, in the look of the form. */
function ParleyLandingView({ content, theme, form, main = true, selected, onSelect, label = "Edit", foot, className }: {
  content: FormLandingContent
  /** The look of its form. */
  theme: FormTheme
  /** The form itself, such as an iframe with its link. It stands where the page has its form. */
  form: React.ReactNode
  /** The page is the whole window, so its first title is the title of the document. */
  main?: boolean
  /** The section that is being edited. */
  selected?: string
  /** Makes each section something to press, instead of a page to use. */
  onSelect?: (id: string) => void
  /** Comes before the name of a section on that press. */
  label?: string
  /** Under the page, such as who made it. */
  foot?: React.ReactNode
  className?: string
}) {
  const place = React.useRef<HTMLElement>(null)
  const center = theme.align === "center"
  const First = main ? "h1" : "h2"
  const top = content.sections.findIndex((one) => one.kind === "top")
  const here = content.sections.findIndex((one) => one.kind === "form")

  function goToForm() {
    place.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })
    /* The keyboard goes on from the form too. */
    place.current?.focus({ preventScroll: true })
  }

  function draw(section: FormLandingSection, n: number) {
    if (section.kind === "top") {
      const Title = n === top ? First : "h2"
      return (
        <div className={cn("grid items-center gap-8", section.picture && "@3xl:grid-cols-[1.1fr_1fr] @3xl:gap-14 has-[[data-lost]]:grid-cols-1", center && !section.picture && "justify-items-center text-center")}>
          <div className={cn("grid gap-5", center && !section.picture && "justify-items-center")}>
            {n === top && theme.logo && <ParleyLogo logo={theme.logo} className="mb-2" />}
            <Title className="max-w-[18ch] text-[36px] leading-[1.06] font-medium tracking-[-0.03em] text-balance wrap-anywhere @2xl:text-[54px]">{section.title || (onSelect && "Your title")}</Title>
            {section.text && <p className="max-w-[52ch] text-[18px] leading-relaxed text-pretty whitespace-pre-line text-ink-2">{section.text}</p>}
            {section.button && here >= 0 && <button type="button" onClick={goToForm} className={cn(button, "mt-2")}>{section.button}</button>}
          </div>
          {section.picture && <div className={cn("aspect-[4/3] overflow-hidden rounded-(--corner)", lostBox)}><ParleyArt src={section.picture} alt={section.alt} /></div>}
        </div>
      )
    }
    if (section.kind === "points")
      return (
        <div className="grid gap-7">
          {section.title && <h2 className={cn(heading, center && "text-center")}>{section.title}</h2>}
          <ul className={cn("grid gap-x-10 gap-y-7", section.items.length > 1 && "@2xl:grid-cols-2", section.items.length > 2 && section.items.length !== 4 && "@4xl:grid-cols-3")}>
            {section.items.map((item) => (
              <li key={item.id} className="grid content-start gap-1.5 border-t-2 border-brand pt-4">
                <h3 className="text-[18px] leading-snug font-semibold wrap-anywhere">{item.title || (onSelect && "A point")}</h3>
                {item.text && <p className="leading-relaxed whitespace-pre-line text-ink-2">{item.text}</p>}
              </li>
            ))}
          </ul>
        </div>
      )
    if (section.kind === "words")
      return (
        <div className={cn("grid max-w-[68ch] gap-4", center && "mx-auto text-center")}>
          {section.title && <h2 className={heading}>{section.title}</h2>}
          <p className="text-[17px] leading-relaxed whitespace-pre-line wrap-anywhere">{section.text || (onSelect && "Your text")}</p>
        </div>
      )
    if (section.kind === "picture")
      return (
        <figure className="grid gap-3">
          <div className="aspect-[2/1] overflow-hidden rounded-(--corner)"><ParleyArt src={section.picture} alt={section.alt} /></div>
          {section.text && <figcaption className="text-[14px] text-ink-2">{section.text}</figcaption>}
        </figure>
      )
    if (section.kind === "quote")
      return (
        <figure className={cn("grid max-w-[34ch] gap-4 @2xl:max-w-[38ch]", center && "mx-auto text-center")}>
          <blockquote className="text-[24px] leading-snug text-pretty text-brand wrap-anywhere @2xl:text-[30px]">{section.text || (onSelect && "What someone said")}</blockquote>
          {section.by && <figcaption className="text-ink-2">{section.by}</figcaption>}
        </figure>
      )
    if (section.kind === "questions")
      return (
        <div className="mx-auto grid w-full max-w-[720px] gap-5">
          {section.title && <h2 className={cn(heading, center && "text-center")}>{section.title}</h2>}
          <div className="divide-y divide-line border-y border-line">
            {section.items.map((item) => (
              <details key={item.id} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-(--focus) [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 wrap-anywhere">{item.title || (onSelect && "A question")}</span>
                  <ChevronDownIcon play="none" className="size-4 shrink-0 text-ink-2 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-[60ch] pb-5 leading-relaxed whitespace-pre-line text-ink-2">{item.text}</p>
              </details>
            ))}
          </div>
        </div>
      )
    return (
      <div className={cn("grid gap-5", center && "justify-items-center text-center")}>
        {section.title && <h2 className={heading}>{section.title}</h2>}
        {section.text && <p className="max-w-[60ch] leading-relaxed whitespace-pre-line text-ink-2">{section.text}</p>}
        <div className="w-full overflow-hidden rounded-(--corner) border border-line-field text-start">{form}</div>
      </div>
    )
  }

  return (
    <div style={themeStyle(theme)} className={cn("@container min-h-full", className)}>
      <div className="mx-auto grid max-w-[1080px] grid-cols-[minmax(0,1fr)] px-5 py-6 @2xl:px-10 @2xl:py-10">
        {content.sections.map((section, n) => (
          <section key={section.id} {...(n === here && { ref: place, tabIndex: -1, "aria-label": section.kind === "form" ? section.title || "The form" : undefined })} data-section={section.id} className="relative scroll-mt-2 py-7 outline-none @2xl:py-11">
            <div inert={!!onSelect}>{draw(section, n)}</div>
            {onSelect && (
              <button type="button" aria-label={`${label} ${LANDING_NAMES[section.kind]}`} aria-pressed={selected === section.id} onClick={() => onSelect(section.id)} className="absolute inset-x-[-10px] inset-y-1 cursor-pointer rounded-[14px] outline-offset-0 outline-(--brand) hover:outline-1 focus-visible:outline-2 aria-pressed:outline-2" />
            )}
          </section>
        ))}
        {(content.foot || foot) && (
          <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[14px] text-ink-2">
            <p className="whitespace-pre-line">{content.foot}</p>
            {foot}
          </footer>
        )}
      </div>
    </div>
  )
}

/** What each kind of section is called. */
const LANDING_NAMES: Record<FormLandingSection["kind"], string> = { top: "the top", points: "the points", words: "the text", picture: "the picture", quote: "the quote", questions: "the questions", form: "the form" }

export { LANDING_NAMES, ParleyLandingView }

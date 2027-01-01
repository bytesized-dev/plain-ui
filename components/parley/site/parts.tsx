"use client"

import * as React from "react"
import Link from "next/link"

import type { FormQuestion, FormValue } from "@/lib/form-model"
import { wordsFor } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { parleyLook } from "@/components/parley/look"
import { ParleyQuestion, type ParleyQuestionProps } from "@/components/parley/blocks/question"
import { SITE_PAGES, sitePath } from "@/components/parley/site/pages"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyNotice } from "@/components/parley/ui/notice"

/** How wide the website is, and the room at its sides. The logo stands on the same line in the app. */
const room = "mx-auto w-full max-w-[1560px] px-4.5 md:px-[30px]"
/** The voice of the website. It is one of the fonts a form can have. */
const voice = "[font-family:'Bricolage_Grotesque_Variable',sans-serif] font-medium text-balance tracking-[-0.035em]"
/** An answer on the page itself: the same parts as in a form, in the colours of the website. */
const asForm = "[--corner:14px] [--scale:1.06] [--button:var(--ink)] [--button-ink:var(--page)]"
const bigButton = "h-12 rounded-[14px] px-6 text-[16px]"

function SiteTitle({ as: As = "h2", className, ...props }: React.ComponentProps<"h2"> & { as?: "h1" | "h2" | "h3" }) {
  return <As className={cn(voice, As === "h1" ? "text-[clamp(44px,7vw,96px)] leading-[0.98]" : "text-[clamp(32px,4vw,56px)] leading-[1.04]", className)} {...props} />
}

function SiteText({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("max-w-[46ch] text-[18px] leading-relaxed text-pretty text-ink-2", className)} {...props} />
}

/** A section with its title. Each page sets the rest of it out in its own way. */
function SiteSection({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn(room, "pt-24 md:pt-36", className)} {...props} />
}

/**
 * The opening of a page: its number, its question, and the place to answer it. `onAnswer` gets what they said in words, and
 * the count at the top goes up.
 */
function SiteAsk({ page, lang, title, text, question, value, onValueChange, children, className, beside, ...props }: Pick<ParleyQuestionProps, "onTimes" | "onPicked" | "trial"> & {
  page: string
  lang?: string
  title?: string
  text: React.ReactNode
  /** Answered with a part of the app. Or draw your own with `children`, which gets the id of the title. */
  question?: FormQuestion
  value?: FormValue
  onValueChange?: (value: FormValue | undefined) => void
  children?: (titleId: string) => React.ReactNode
  /** What the answer changes, beside it on a wide window. */
  beside?: React.ReactNode
  className?: string
}) {
  const id = React.useId()
  const at = SITE_PAGES.findIndex((one) => one.id === page)
  return (
    <section aria-labelledby={id} className={cn(room, "pt-12 md:pt-20", beside && "grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]", className)}>
      <div className="min-w-0">
        <SiteTitle as="h1" id={id} lang={lang} tabIndex={-1} className="max-w-[14ch] outline-none">
          <span aria-hidden className="me-[0.28em] inline-block align-[0.42em] text-[max(17px,0.36em)] font-semibold tracking-normal text-brand tabular-nums">{at + 1}</span>
          {title ?? SITE_PAGES[at].ask}
        </SiteTitle>
        <SiteText lang={lang} className="mt-5 md:text-[20px]">{text}</SiteText>
        {/* On the page itself a letter picks nothing, so none is shown. */}
        <div className={cn("mt-9 [&_label_.uppercase]:hidden", asForm)}>
          {question && onValueChange && <ParleyQuestion question={question} value={value} onValueChange={onValueChange} words={wordsFor(lang ?? "en")} labelledBy={id} {...props} />}
          {children?.(id)}
        </div>
      </div>
      {beside}
    </section>
  )
}

/** Where the website ends on a page: the next question, as large as the one above. */
function SiteNext({ page }: { page?: string }) {
  const next = SITE_PAGES[SITE_PAGES.findIndex((one) => one.id === page) + 1]
  if (!next) return null
  return (
    <section className={cn(room, "pt-24 md:pt-32")}>
      <Link href={sitePath(next.id)} className="group block w-fit rounded-[16px] outline-offset-8 focus-ring">
        <span className="block text-[17px] text-ink-2">Next question</span>
        <span className={cn(voice, "mt-3 block max-w-[16ch] text-[clamp(36px,5.6vw,80px)] leading-[1.02]")}>
          <span aria-hidden className="me-[0.28em] inline-block align-[0.42em] text-[max(17px,0.36em)] font-semibold tracking-normal text-brand tabular-nums">{SITE_PAGES.indexOf(next) + 1}</span>
          {next.ask}
          <ArrowRightIcon aria-hidden play="none" className="ms-[0.25em] inline-block size-[0.6em] transition-transform duration-300 ease-plain group-hover:translate-x-[0.15em] motion-reduce:transition-none" />
        </span>
      </Link>
    </section>
  )
}

/** Gives a part of the app its own colours again, in a section that wears a theme. */
function SiteApp({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(parleyLook, "min-w-0 [color-scheme:light] dark:[color-scheme:dark]", className)} {...props} />
}

/** A file that did not come can be asked for again, and the rest of the page stays. */
class Again extends React.Component<{ children: React.ReactNode }, { failed: boolean; away: boolean }> {
  state = { failed: false, away: false }
  static getDerivedStateFromError = (error: Error) => ({ failed: true, away: /chunk|import|fetch|load/i.test(`${error?.name} ${error?.message}`) })
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="grid size-full min-h-[inherit] place-items-center p-6">
        <ParleyNotice tone="danger" title={this.state.away ? "This part did not load." : "This part stopped."} action={<ParleyButton kind="outline" size="sm" onClick={() => this.setState({ failed: false })}>Try again</ParleyButton>}>{this.state.away ? "Check your connection." : "It starts over when you try again."}</ParleyNotice>
      </div>
    )
  }
}

/** Keeps the place of a heavy part until someone is near it, or the page has been still for a moment. It is never drawn on the server. */
function SiteNear({ className, soon = false, children }: { /** Say how tall the part is here, so nothing moves when it comes. */ className?: string; /** The first thing on a page: it does not wait. */ soon?: boolean; children: React.ReactNode }) {
  const place = React.useRef<HTMLDivElement>(null)
  const [here, setHere] = React.useState(false)
  React.useEffect(() => {
    if (here) return
    const come = () => setHere(true)
    const timer = window.setTimeout(come, soon ? 0 : 3000)
    const seen = new IntersectionObserver(([one]) => one.isIntersecting && come(), { rootMargin: "700px" })
    seen.observe(place.current!)
    return () => (window.clearTimeout(timer), seen.disconnect())
  }, [here, soon])
  return <div ref={place} className={className}>{here && <Again>{children}</Again>}</div>
}

/** A window of the app. What is in it is the real thing. */
function SiteWindow({ name, label, bar, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { name: React.ReactNode; /** What someone hears it is. */ label: string; /** On the right of its bar. */ bar?: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className={cn("isolate flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-line bg-page text-ink shadow-(--elev-pop) contain-layout", className)} {...props}>
      <div className="flex min-h-13 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-1.5">
        <span className="min-w-0 truncate text-[15px] font-medium">{name}</span>
        {bar}
      </div>
      {children}
    </div>
  )
}

/** A phone with a form on it. */
function SitePhone({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("w-[330px] max-w-full shrink-0 rounded-[46px] bg-[#0d090e] p-[9px] shadow-[0_30px_60px_-18px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.14)]", className)} {...props}>
      <div className="h-[640px] overflow-hidden rounded-[37px] contain-layout [&_[data-scroll]]:overscroll-auto [&_label_span.uppercase]:hidden">{children}</div>
    </div>
  )
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export { asForm, bigButton, calm, room, SiteApp, SiteAsk, SiteNear, SiteNext, SitePhone, SiteSection, SiteText, SiteTitle, SiteWindow, voice }

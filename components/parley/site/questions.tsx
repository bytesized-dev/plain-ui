"use client"

import * as React from "react"
import Link from "next/link"

import { later } from "@/lib/later"
import { readQuestions, type FormContent, type FormKind, type FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { paths } from "@/components/parley/app/paths"
import { TEMPLATES } from "@/components/parley/app/templates"
import { signUpTo } from "@/components/parley/site/frame"
import { THEMES } from "@/components/parley/app/themes"
import { asForm, room, SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"
import { PARLEY_KINDS, ParleyKind } from "@/components/parley/ui/kind"
import { answerLine, themeStyle } from "@/components/parley/ui/theme"

/* What is heavy comes in a file of its own, after the page. */
const OneKind = later(() => import("@/components/parley/site/questions-parts").then((file) => file.OneKind))

const themeOf = (id: string) => THEMES.find((one) => one.id === id)!
const LIST = `What is your name?
Which evenings could you come?
- Tuesday
- Wednesday
- Thursday
How many of you are there?
Anything we should know?`

function ParleySiteQuestions() {
  const [visit, say] = useVisit()
  const asked = visit.questions ?? ""
  const [kind, setKind] = React.useState<FormKind>("rating")
  const [list, setList] = React.useState(LIST)
  const found = React.useMemo(() => readQuestions(list), [list])
  return (
    <>
      <SiteAsk page="questions" text="Type it here. It is the first question of your form.">
        {(titleId) => <input aria-labelledby={titleId} value={asked} maxLength={120} placeholder="How was your first week?" onChange={(event) => say("questions", event.target.value)} className={cn(answerLine, asForm, "max-w-3xl text-[clamp(22px,3vw,40px)]")} />}
      </SiteAsk>
      <div className={cn(room, "mt-14 grid items-start gap-x-12 gap-y-10 md:mt-20 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]")}>
        <div className="grid grid-cols-1 gap-7">
          <h2 className="text-[19px] text-ink-2">And this is how people answer it. Pick a way.</h2>
          {PARLEY_KINDS.map((group) => (
            <div key={group.title} role="radiogroup" aria-label={group.title}>
              <p aria-hidden className="mb-2.5 text-[15px] font-medium">{group.title}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.kinds.map((one) => (
                  <label key={one.kind} title={one.hint} className="relative flex min-h-10 cursor-pointer items-center gap-2 rounded-[11px] bg-fill ps-1.5 pe-3 text-[15px] hover:bg-hover has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)">
                    <input type="radio" name="kind" checked={kind === one.kind} onChange={() => setKind(one.kind)} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />
                    <ParleyKind kind={one.kind} className="size-7 rounded-[8px]" />
                    {one.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <SiteNear soon className="sticky top-[68px] z-10 h-[330px] overflow-hidden rounded-[22px] bg-fill max-lg:order-first max-lg:shadow-(--elev-pop) md:top-27 lg:top-32 lg:h-[560px] lg:rounded-[28px]"><OneKind kind={kind} title={asked} /></SiteNear>
      </div>

      <SiteSection>
        <SiteTitle className="max-w-[15ch]">Paste the list you already have.</SiteTitle>
        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-2">
          <label className="flex flex-col rounded-[28px] bg-fill p-6 md:p-9">
            <span className="text-[15px] text-ink-2">Your notes, one question on each line</span>
            <textarea value={list} onChange={(event) => setList(event.target.value)} rows={9} spellCheck={false} className="mt-4 min-h-72 w-full flex-1 resize-none bg-transparent text-[18px] leading-[1.75] outline-none focus-visible:underline focus-visible:decoration-line-strong md:text-[20px]" />
          </label>
          <div style={themeStyle(themeOf("blush"))} className="rounded-[28px] p-6 md:p-9">
            <h3 className="text-[15px] text-ink-2">{found.length === 1 ? "One question" : `${found.length} questions`} in your form</h3>
            <ol className="mt-5 grid gap-5">
              {found.map((one, n) => (
                <li key={n} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
                  <ParleyKind kind={one.kind} className="mt-0.5 bg-(--tint) text-brand" />
                  <div className="min-w-0">
                    <p className="text-[20px] leading-snug font-medium break-words">{one.title}</p>
                    {one.options && <p className="mt-1 text-[16px] break-words text-ink-2">{one.options.map((option) => option.label).join(", ")}</p>}
                  </div>
                </li>
              ))}
            </ol>
            {found.length === 0 && <p className="mt-2 text-[18px]">Write a line on the left, and it turns into a question.</p>}
          </div>
        </div>
      </SiteSection>

      <section className="pt-24 md:pt-36">
        <div className={cn(room, "flex flex-wrap items-end justify-between gap-6")}>
          <SiteTitle className="max-w-[15ch]">Or start from a good first question.</SiteTitle>
          <SiteText>{TEMPLATES.length} forms are written already. Take one and change the words.</SiteText>
        </div>
        <ul tabIndex={0} aria-label="Templates" className="mt-12 flex snap-x scroll-px-4.5 gap-4 overflow-x-auto px-4.5 pt-1 pb-6 focus-ring-inset md:scroll-px-[30px] md:px-[30px]">
          {TEMPLATES.map((one) => (
            <li key={one.id} className="snap-start">
              <Link href={signUpTo(paths.template(one.id))} style={themeStyle(one.content.theme)} className="flex h-[380px] w-[300px] flex-col justify-between rounded-[24px] p-7 shadow-[inset_0_0_0_1px_var(--line)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--focus)">
                <span>
                  <span className="block text-[25px] leading-[1.18] font-medium text-balance">{(first(one.content).title).replace(/,? ?\{\{[^}]+\}\}/g, "")}</span>
                  <Way question={first(one.content)} />
                </span>
                <span className="text-[16px] text-ink-2">{one.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <SiteNext page="questions" />
    </>
  )
}

/* The first question that has something to see, and how someone answers it. */
const first = ({ questions }: FormContent) => questions.find((one) => one.options?.length || one.kind === "rating" || one.kind === "scale") ?? questions.find((one) => one.kind !== "statement") ?? questions[0]
function Way({ question }: { question: FormQuestion }) {
  if (question.options?.length)
    return <span aria-hidden className="mt-6 grid gap-2">{question.options.slice(0, 3).map((one) => <span key={one.id} className="flex min-h-10 items-center rounded-(--corner) border border-line-field px-4 text-[15px] leading-tight text-ink">{one.label}</span>)}</span>
  if (question.kind === "rating" || question.kind === "scale")
    return <span aria-hidden className="mt-6 flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="grid size-10 place-items-center rounded-(--corner) border border-line-field text-[15px]">{n}</span>)}</span>
  return <span aria-hidden className="mt-14 block border-b-2 border-line-field" />
}

export { ParleySiteQuestions }

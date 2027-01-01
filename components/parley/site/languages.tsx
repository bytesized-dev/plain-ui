"use client"

import * as React from "react"

import { checkForm } from "@/lib/form-check"
import type { FormContent, FormQuestion } from "@/lib/form-model"
import { inLanguage } from "@/lib/form-translate"
import { cn } from "@/lib/utils"
import { ParleyFormCheck } from "@/components/parley/blocks/form-check"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { sampleTranslation } from "@/components/parley/app/sample-words"
import { SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { contentOf, formOf } from "@/components/parley/site/sample"
import { useVisit } from "@/components/parley/site/visit"
import { ParleyButton } from "@/components/parley/ui/button"

const SPOKEN = [
  { id: "en", name: "English", ask: "Which language do you answer in?", text: "The form below speaks it too." },
  { id: "es", name: "Español", ask: "¿En qué idioma respondes?", text: "El formulario de abajo también lo habla." },
  { id: "fr", name: "Français", ask: "Dans quelle langue répondez-vous ?", text: "Le formulaire ci-dessous la parle aussi." },
  { id: "de", name: "Deutsch", ask: "In welcher Sprache antwortest du?", text: "Das Formular darunter spricht sie auch." },
]
const QUESTION: FormQuestion = { id: "language", kind: "choice", title: "", options: SPOKEN.map((one) => ({ id: one.id, label: one.name })) }

function ParleySiteLanguages() {
  const [visit, say] = useVisit()
  const spoken = SPOKEN.find((one) => one.name === visit.languages) ?? SPOKEN[0]
  return (
    <>
      <SiteAsk
        page="languages"
        lang={spoken.id}
        title={spoken.ask}
        text={spoken.text}
        className="[&_h1]:max-w-[18ch] sm:[&_[role=radiogroup]]:max-w-none sm:[&_[role=radiogroup]]:grid-cols-4"
        question={QUESTION}
        value={visit.languages ? [spoken.id] : undefined}
        onValueChange={(value) => say("languages", SPOKEN.find((one) => one.id === (value as string[])?.[0])?.name ?? "")}
      />
      <div className="mt-14 md:mt-20">
        <SiteNear soon className="h-[700px] bg-fill md:h-[760px]"><Spoken language={spoken.id} onLanguage={(id) => say("languages", SPOKEN.find((one) => one.id === id)!.name)} /></SiteNear>
      </div>

      <SiteSection>
        <SiteTitle className="max-w-[16ch]">It reads your form before they do.</SiteTitle>
        <SiteText className="mt-5">Pale words, shouting, a list that never ends. It finds them, says why, and puts most of them right. This form has a few.</SiteText>
        <SiteNear className="mt-12 min-h-[1420px] md:min-h-[1141px] lg:min-h-[560px]"><Check /></SiteNear>
      </SiteSection>

      <SiteSection>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2">
          <SiteTitle>Put the mouse away.</SiteTitle>
          <SiteText className="self-end">Press start, then answer with letters and Enter. Everyone can, and some people have to.</SiteText>
        </div>
        <SiteNear className="mt-12 min-h-[824px] md:min-h-[620px]"><Keys /></SiteNear>
      </SiteSection>
      <SiteNext page="languages" />
    </>
  )
}

function Spoken({ language, onLanguage }: { language: string; onLanguage: (language: string) => void }) {
  const content = React.useMemo(() => {
    const form = contentOf("spring")
    return { ...form, translations: Object.fromEntries(["es", "fr", "de"].map((one) => [one, sampleTranslation(form, one)])) }
  }, [])
  return <ParleyPlayer content={React.useMemo(() => inLanguage(content, language), [content, language])} languages={SPOKEN.map((one) => one.id)} onLanguage={onLanguage} trial className="[&_[data-scroll]]:overscroll-auto" />
}

/* The studio rules, written in a hurry. */
const hard = (form: FormContent): FormContent => ({
  ...form,
  theme: { ...form.theme, ink: "#b9b3a4" },
  questions: form.questions.map((one, n) => (n ? one : { ...one, title: "TELL US WHO YOU ARE" })),
})

function Check() {
  const start = React.useMemo(() => hard(formOf("rules").draft), [])
  const [form, setForm] = React.useState(start)
  const checks = React.useMemo(() => checkForm(form), [form])
  const [shown, setShown] = React.useState<string>()
  const about = form.questions.find((one) => one.id === shown)
  return (
    <div className="grid items-start gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div data-pale-example={form.theme.ink === start.theme.ink || undefined} className="h-[560px] overflow-hidden rounded-[28px] lg:sticky lg:top-32"><ParleyPlayer key={shown} content={form} trial defaultPlace={{ at: "question", id: about?.id ?? form.questions[0].id }} className="[&_[data-scroll]]:overscroll-auto" /></div>
      <div className="grid grid-cols-1 gap-5">
        <ParleyFormCheck checks={checks} onShow={setShown} onFix={(finding) => finding.fixed && (setForm(finding.fixed), finding.about && setShown(finding.about))} />
        {form !== start && <ParleyButton kind="outline" className="w-fit" onClick={() => (setForm(start), setShown(undefined))}>Put the problems back</ParleyButton>}
      </div>
    </div>
  )
}

/* Shows the last key beside the form, so it is plain that nothing else is needed. */
function Keys() {
  const content = React.useMemo(() => contentOf("quiz"), [])
  const [key, setKey] = React.useState("")
  const place = React.useRef<HTMLDivElement>(null)
  return (
    <div className="grid overflow-hidden rounded-[28px] bg-fill md:h-[620px] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="flex flex-col items-center justify-center gap-7 p-10">
        <kbd aria-hidden className={cn("grid h-28 min-w-28 place-items-center rounded-[22px] border border-line-strong bg-surface px-6 font-sans text-[44px] font-medium shadow-[0_6px_0_var(--line-strong)] transition-transform", !key && "text-ink-3")}>{key || "A"}</kbd>
        <ParleyButton size="lg" onClick={() => (place.current!.querySelector<HTMLElement>("[data-pick], [data-answer], [data-go], h2")?.focus({ preventScroll: true }), place.current!.scrollIntoView({ block: "nearest" }))}>{key ? "Go on with the keys" : "Start with the keys"}</ParleyButton>
      </div>
      <div ref={place} onKeyDownCapture={(event) => setKey(event.key === " " ? "Space" : event.key.startsWith("Arrow") ? { Up: "↑", Down: "↓", Left: "←", Right: "→" }[event.key.slice(5)]! : event.key.length === 1 ? event.key.toUpperCase() : event.key)} className="h-[560px] md:h-auto md:min-h-0">
        <ParleyPlayer content={content} trial className="[&_[data-scroll]]:overscroll-auto" />
      </div>
    </div>
  )
}

export { ParleySiteLanguages }

"use client"

import { later } from "@/lib/later"
import type { FormQuestion } from "@/lib/form-model"
import { SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"

/* What is heavy comes in a file of its own, after the page. */
const Spoken = later(() => import("@/components/parley/site/languages-parts").then((file) => file.Spoken))
const Check = later(() => import("@/components/parley/site/languages-parts").then((file) => file.Check))
const Keys = later(() => import("@/components/parley/site/languages-parts").then((file) => file.Keys))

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

export { ParleySiteLanguages }

"use client"

import { later } from "@/lib/later"
import type { FormQuestion } from "@/lib/form-model"
import { SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"

/* What is heavy comes in a file of its own, after the page. */
const Place = later(() => import("@/components/parley/site/sharing-parts").then((file) => file.Place))
const Sources = later(() => import("@/components/parley/site/sharing-parts").then((file) => file.Sources))

const PLACES = [
  { id: "door", label: "On the shop door", title: "A code they can point a phone at." },
  { id: "chat", label: "In a chat", title: "A link that shows what it is." },
  { id: "mail", label: "In an email", title: "One press, and they are in it." },
  { id: "page", label: "On your website", title: "Part of your page, in your look." },
]
const QUESTION: FormQuestion = { id: "where", kind: "choice", title: "", options: PLACES.map(({ id, label }) => ({ id, label })) }

const DOORS = [
  { title: "Only until Friday", text: "Pick the day it opens and the day it closes. After that it says so, in your words." },
  { title: "Only the first twelve", text: "Set how many answers you want. When the last place is gone, nobody fills it in for nothing." },
  { title: "Only people with the word", text: "Put a password in front of it, and tell it to the ones you like." },
  { title: "Only once each", text: "Send it to a list of addresses, and see who has not answered yet." },
]

function ParleySiteSharing() {
  const [visit, say] = useVisit()
  const place = PLACES.find((one) => one.label === visit.sharing)
  return (
    <>
      <SiteAsk
        page="sharing"
        text="It is one link. Where you put it is up to you."
        className="lg:[&>div:last-child_[role=radiogroup]]:max-w-none lg:[&>div:last-child_[role=radiogroup]]:grid-cols-4"
        question={QUESTION}
        value={place && [place.id]}
        onValueChange={(value) => say("sharing", PLACES.find((one) => one.id === (value as string[])?.[0])?.label ?? "")}
      />
      <div className="px-2 pt-10 md:px-[30px] md:pt-14">
        <SiteNear soon className="mx-auto min-h-[760px] max-w-[1500px] overflow-hidden rounded-[28px] bg-fill"><Place id={place?.id ?? "door"} title={(place ?? PLACES[0]).title} /></SiteNear>
      </div>

      <SiteSection className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="lg:sticky lg:top-36">
          <SiteTitle>The door or the newsletter?</SiteTitle>
          <SiteText className="mt-5">Give each place a link of its own. Then you know which one people came by, and where to hang the next one.</SiteText>
        </div>
        <SiteNear className="min-h-[465px] md:min-h-[282px]"><Sources /></SiteNear>
      </SiteSection>

      <SiteSection>
        <SiteTitle className="max-w-[13ch]">You decide who gets in.</SiteTitle>
        <dl className="mt-14 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {DOORS.map((one) => (
            <div key={one.title}>
              <dt className="text-[23px] leading-tight font-medium tracking-[-0.015em]">{one.title}</dt>
              <dd className="mt-3 text-[17px] leading-relaxed text-ink-2">{one.text}</dd>
            </div>
          ))}
        </dl>
      </SiteSection>
      <SiteNext page="sharing" />
    </>
  )
}

export { ParleySiteSharing }

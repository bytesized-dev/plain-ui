"use client"

import { later } from "@/lib/later"
import { type FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { room, SiteAsk, SiteNear, SiteNext, SiteSection, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"

/* What is heavy comes in a file of its own, after the page. */
const Landed = later(() => import("@/components/parley/site/answers-parts").then((file) => file.Landed))
const Topics = later(() => import("@/components/parley/site/answers-parts").then((file) => file.Topics))
const Left = later(() => import("@/components/parley/site/answers-parts").then((file) => file.Left))
const Report = later(() => import("@/components/parley/site/answers-parts").then((file) => file.Report))

const STARS: FormQuestion = { id: "stars", kind: "rating", title: "", max: 5 }
const starsIn = (said?: string) => Number(said?.[0]) || undefined

function ParleySiteAnswers() {
  const [visit, say] = useVisit()
  const stars = starsIn(visit.answers)
  return (
    <>
      <SiteAsk page="answers" text="You were not there, we know. Say something anyway, and see where it lands." question={STARS} value={stars} onValueChange={(value) => say("answers", value ? `${value} ${value === 1 ? "star" : "stars"}` : "")} beside={<SiteNear soon className="min-h-[474px]"><Landed stars={stars} /></SiteNear>} />

      <SiteSection className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-36">
          <SiteTitle>It reads every one for you.</SiteTitle>
          <SiteText className="mt-5">It sorts what people wrote by what it is about, and keeps their own words.</SiteText>
        </div>
        <SiteNear className="min-h-[301px]"><Topics /></SiteNear>
      </SiteSection>

      <section className="mt-28 bg-fill md:mt-44">
        <div className={cn(room, "grid items-center gap-x-16 gap-y-12 py-16 md:py-24 lg:grid-cols-2")}>
          <div>
            <SiteTitle>And it knows where they gave up.</SiteTitle>
            <SiteText className="mt-5">See the question people left at. Make it shorter, or let them skip it.</SiteText>
          </div>
          <SiteNear className="min-h-[434px] md:min-h-[338px]"><Left /></SiteNear>
        </div>
      </section>

      <SiteSection className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <SiteNear className="min-h-[1000px] max-lg:order-2"><Report /></SiteNear>
        <div className="lg:sticky lg:top-36">
          <SiteTitle>Show it to the others.</SiteTitle>
          <SiteText className="mt-5">A report has a link of its own. It shows the sums, and never who said what.</SiteText>
        </div>
      </SiteSection>
      <SiteNext page="answers" />
    </>
  )
}

export { ParleySiteAnswers }

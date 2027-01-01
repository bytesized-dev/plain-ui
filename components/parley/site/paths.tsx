"use client"

import { later } from "@/lib/later"
import { emptyContent, sayRule, type FormContent, type FormQuestion, type FormValue } from "@/lib/form-model"
import { THEMES } from "@/components/parley/app/themes"
import { SiteAsk, SiteNear, SiteNext, SiteSection, SiteTitle } from "@/components/parley/site/parts"
import { useVisit } from "@/components/parley/site/visit"
import { themeStyle } from "@/components/parley/ui/theme"

/* What is heavy comes in a file of its own, after the page. */
const Ways = later(() => import("@/components/parley/site/paths-parts").then((file) => file.Ways))
const Price = later(() => import("@/components/parley/site/paths-parts").then((file) => file.Price))

const kiln = { ...THEMES.find((one) => one.id === "kiln")!, picture: undefined }
const ASK: FormQuestion = { id: "before", kind: "yesno", title: "" }
const SAID = { true: "Yes", false: "No" }

function ParleySitePaths() {
  const [visit, say] = useVisit()
  const answer = visit.paths === "Yes" ? true : visit.paths === "No" ? false : undefined
  const answered = (value: FormValue | undefined) => say("paths", value === undefined ? "" : SAID[String(value) as "true" | "false"])
  return (
    <>
      <SiteAsk page="paths" text="Say yes or no, and see which way it takes you." question={ASK} value={answer} onValueChange={answered} />
      <div style={themeStyle(kiln)} className="mt-16 md:mt-20">
        <SiteNear soon className="min-h-[1488px] lg:min-h-[796px]"><Ways answer={answer} onAnswer={answered} /></SiteNear>
      </div>
      <SiteSection>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <SiteTitle>You can read a rule out loud.</SiteTitle>
          <ul className="grid gap-7 self-center">
            {RULES.questions.flatMap((one) => one.rules?.map((rule) => (
              <li key={rule.id}>
                <p className="text-[17px] text-ink-2">{one.title}</p>
                <p className="mt-1 text-[clamp(21px,2vw,28px)] leading-snug tracking-[-0.01em] text-balance">{sayRule(RULES, rule)}</p>
              </li>
            )) ?? [])}
          </ul>
        </div>
      </SiteSection>
      <section style={themeStyle(THEMES.find((one) => one.id === "cobalt")!)} className="mt-28 md:mt-44">
        <SiteNear className="min-h-[944px] lg:min-h-[622px]"><Price /></SiteNear>
      </section>
      <SiteNext page="paths" />
    </>
  )
}

/* The form for a whole group, with its rules to read. */
const RULES: FormContent = {
  ...emptyContent(),
  questions: [
    { id: "before", kind: "yesno", title: "Have you made pottery before?", rules: [{ id: "r1", match: "all", tests: [{ about: "before", is: "is", value: "false" }], goTo: "age" }] },
    { id: "kiln", kind: "yesno", title: "Do you need space in the kiln?" },
    { id: "age", kind: "number", title: "How old is the youngest of you?", rules: [{ id: "r2", match: "all", tests: [{ about: "age", is: "under", value: "8" }], goTo: "grown" }] },
    { id: "count", kind: "number", title: "How many of you are there?", rules: [{ id: "r3", match: "all", tests: [{ about: "count", is: "over", value: "12" }], goTo: "call" }] },
    { id: "grown", kind: "text", title: "Who comes along with the children?" },
  ],
  endings: [{ id: "call", title: "Let us call you" }],
}

export { ParleySitePaths }

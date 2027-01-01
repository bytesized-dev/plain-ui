"use client"

import * as React from "react"

import { emptyContent, sayRule, wayThrough, type FormContent, type FormValue, type FormValues } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { THEMES } from "@/components/parley/app/themes"
import { ParleyMap } from "@/components/parley/blocks/map"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { room, SiteApp, SiteAsk, SiteNear, SiteNext, SitePhone, SiteSection, SiteTitle } from "@/components/parley/site/parts"
import { contentOf } from "@/components/parley/site/sample"
import { useVisit } from "@/components/parley/site/visit"
import { themeStyle } from "@/components/parley/ui/theme"

const kiln = THEMES.find((one) => one.id === "kiln")!
const FORM: FormContent = {
  ...emptyContent(),
  theme: { ...kiln, picture: undefined },
  questions: [
    { id: "before", kind: "yesno", title: "Have you made pottery before?", required: true, rules: [{ id: "r1", match: "all", tests: [{ about: "before", is: "is", value: "false" }], goTo: "first" }] },
    { id: "what", kind: "choice", title: "What are you working on?", required: true, options: [{ id: "a", label: "Bowls and plates" }, { id: "b", label: "Something tall" }, { id: "c", label: "My own glaze" }] },
    { id: "kiln", kind: "yesno", title: "Do you need space in the kiln?", required: true, next: "open" },
    { id: "first", kind: "choice", title: "What would you like to take home?", required: true, options: [{ id: "a", label: "A bowl" }, { id: "b", label: "A cup" }, { id: "c", label: "A story" }] },
  ],
  endings: [
    { id: "class", title: "Start on a Saturday", text: "Two hours, clay and apron included. You take home what you make.", again: true },
    { id: "open", title: "Come to the open studio", text: "A wheel and a shelf are yours every Thursday evening.", again: true },
  ],
}
const SAID = { true: "Yes", false: "No" }

function ParleySitePaths() {
  const [visit, say] = useVisit()
  const answer = visit.paths === "Yes" ? true : visit.paths === "No" ? false : undefined
  const answered = (value: FormValue | undefined) => say("paths", value === undefined ? "" : SAID[String(value) as "true" | "false"])
  return (
    <>
      <SiteAsk page="paths" text="Say yes or no, and see which way it takes you." question={FORM.questions[0]} value={answer} onValueChange={answered} />
      <div style={themeStyle(FORM.theme)} className="mt-16 md:mt-20">
        <SiteNear soon className="min-h-[1488px] lg:min-h-[796px]"><Ways answer={answer} onAnswer={answered} /></SiteNear>
      </div>
      <SiteSection>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <SiteTitle>You can read a rule out loud.</SiteTitle>
          <ul className="grid gap-7 self-center">
            {[...FORM.questions, ...RULES.questions].flatMap((one) => one.rules?.map((rule) => (
              <li key={rule.id}>
                <p className="text-[17px] text-ink-2">{one.title}</p>
                <p className="mt-1 text-[clamp(21px,2vw,28px)] leading-snug tracking-[-0.01em] text-balance">{sayRule(one.id === "before" ? FORM : RULES, rule)}</p>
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

/* Two more rules a shop might have, to read. */
const RULES: FormContent = {
  ...emptyContent(),
  questions: [
    { id: "count", kind: "number", title: "How many of you are there?", rules: [{ id: "r2", match: "all", tests: [{ about: "count", is: "over", value: "12" }], goTo: "call" }] },
    { id: "stars", kind: "rating", title: "How was it?", rules: [{ id: "r3", match: "all", tests: [{ about: "stars", is: "under", value: "3" }], goTo: "sorry" }] },
    { id: "sorry", kind: "long", title: "What went wrong?" },
  ],
  endings: [{ id: "call", title: "Let us call you" }],
}

function Ways({ answer, onAnswer }: { answer?: boolean; onAnswer: (value: FormValue | undefined) => void }) {
  const [at, setAt] = React.useState("before")
  const first = answer === undefined ? "before" : answer ? "what" : "first"
  return (
    <div className={cn(room, "grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_330px]")}>
      <div className="min-w-0">
        <h2 className="text-[clamp(28px,3vw,44px)] leading-[1.1] font-medium tracking-[-0.02em]">{answer === undefined ? "One form, two ways through it." : answer ? "You skip the talk for beginners." : "Nobody asks you about kilns."}</h2>
        <SiteApp className="mt-8 rounded-[20px]"><ParleyMap content={FORM} selected={answer === undefined ? "before" : at} className="h-[600px] rounded-[20px]" /></SiteApp>
      </div>
      <SitePhone role="group" aria-label="The form on a phone" className="max-lg:mx-auto">
        <ParleyPlayer
          key={first}
          content={FORM}
          trial
          defaultValues={answer === undefined ? undefined : { before: answer }}
          defaultPlace={{ at: "question", id: first }}
          onStep={(values, next) => {
            setAt(next)
            if (next !== "before") onAnswer(values.before)
          }}
          onFinish={({ endingId }) => setAt(endingId)}
          onRestart={() => onAnswer(undefined)}
        />
      </SitePhone>
    </div>
  )
}

const coins = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
/* The form adds up a price, and the number beside it is that price. */
function Price() {
  const content = React.useMemo(() => ({ ...contentOf("party"), theme: THEMES.find((one) => one.id === "cobalt")! }), [])
  const [values, setValues] = React.useState<FormValues>({ people: 8, make: ["bowls"], food: true })
  const total = Number(wayThrough(content, values).variables.price) || 0
  const set = (change: FormValues) => setValues((now) => ({ ...now, ...change }))
  const people = Number(values.people)
  const make = (values.make as string[])[0]
  const box = "relative flex min-h-12 cursor-pointer items-center rounded-(--corner) border border-line-field px-5 text-[17px] has-checked:border-brand has-checked:bg-brand has-checked:text-brand-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)"
  return (
    <div className={cn(room, "grid gap-x-16 gap-y-12 py-16 md:py-24 lg:grid-cols-2")}>
      <div className="flex flex-col justify-between gap-10">
        <div>
          <h2 className="max-w-[12ch] text-[clamp(34px,4.6vw,68px)] leading-[1.03] font-medium tracking-[-0.03em] text-balance">It does the sums while they answer.</h2>
          <p className="mt-5 max-w-[40ch] text-[18px] leading-relaxed text-ink-2">Every answer can add to a price, a score or a word. Nobody waits two days for an offer.</p>
        </div>
        <p role="status" className="text-[clamp(96px,15vw,232px)] leading-[0.82] font-medium tracking-[-0.06em] text-brand tabular-nums">{coins.format(total)}</p>
      </div>
      <div className="grid content-center gap-10">
        <label className="grid gap-3">
          <span className="text-[24px] font-medium">How many people are coming? <span className="text-brand tabular-nums">{people}</span></span>
          <input type="range" min={2} max={30} value={people} onChange={(event) => set({ people: Number(event.target.value) })} className="h-11 w-full cursor-pointer accent-(--brand) focus-visible:outline-2 focus-visible:outline-(--focus)" />
        </label>
        <fieldset>
          <legend className="text-[24px] font-medium">What do you want to make?</legend>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {content.questions.find((one) => one.id === "make")!.options!.map((one) => <label key={one.id} className={box}><input type="radio" name="make" checked={make === one.id} onChange={() => set({ make: [one.id] })} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />{one.label}</label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[24px] font-medium">Shall we set the table?</legend>
          <div className="mt-4 flex gap-2.5">
            {[true, false].map((one) => <label key={String(one)} className={box}><input type="radio" name="food" checked={values.food === one} onChange={() => set({ food: one })} className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0" />{one ? "Yes, please" : "No, thank you"}</label>)}
          </div>
        </fieldset>
      </div>
    </div>
  )
}

export { ParleySitePaths }

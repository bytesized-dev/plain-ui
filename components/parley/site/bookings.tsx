"use client"

import * as React from "react"

import { sayMoney, sayValue, type FormQuestion, type FormValue, type FormValues } from "@/lib/form-model"
import { wordsFor } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/icons/check"
import { ParleyQuestion } from "@/components/parley/blocks/question"
import { ParleySignatureMark, type ParleySignatureValue } from "@/components/parley/blocks/signature"
import { asForm, room, SiteAsk, SiteNear, SiteNext, SiteText, SiteTitle } from "@/components/parley/site/parts"
import { contentOf } from "@/components/parley/site/sample"
import { useVisit } from "@/components/parley/site/visit"

const words = wordsFor("en")
const ask = (id: string): FormQuestion => contentOf("lesson").questions.find((one) => one.id === id)!

function ParleySiteBookings() {
  const [, say] = useVisit()
  const [values, setValues] = React.useState<FormValues>({})
  const set = (id: string) => (value: FormValue | undefined) => setValues((now) => ({ ...now, [id]: value as FormValue }))
  return (
    <div className={cn(room, "grid items-start gap-x-16 px-0! lg:grid-cols-[minmax(0,1fr)_420px] lg:pe-[30px]!")}>
      <div className="min-w-0">
        <SiteAsk page="bookings" text="These are the free hours of a made-up studio. Take one, and watch the slip fill in.">
          {(titleId) => (
            <SiteNear soon className="min-h-[411px] md:min-h-[282px]">
              <Ask id="time" labelledBy={titleId} value={values.time} onValueChange={(time) => (set("time")(time), say("bookings", time ? sayValue(ask("time"), time) : ""))} />
            </SiteNear>
          )}
        </SiteAsk>
        <Step title="Sign for it." text="With a finger, a mouse, or just your name. The drawing is kept with the answer.">
          {(id) => <SiteNear className="min-h-[210px] md:min-h-[276px]"><Ask id="rules" labelledBy={id} value={values.rules} onValueChange={set("rules")} /></SiteNear>}
        </Step>
        <Step title="Leave a deposit." text="People pay inside the form, so a booked hour is an hour they come. Nothing is charged here.">
          {(id) => <SiteNear className="min-h-[173px]"><Ask id="deposit" labelledBy={id} value={values.deposit} onValueChange={set("deposit")} /></SiteNear>}
        </Step>
      </div>
      <div className="px-4.5 pt-16 md:px-[30px] lg:sticky lg:top-32 lg:px-0 lg:pt-20"><Slip values={values} /></div>
      <div className="lg:col-span-2"><SiteNext page="bookings" /></div>
    </div>
  )
}

function Step({ title, text, children }: { title: string; text: string; children: (id: string) => React.ReactNode }) {
  const id = React.useId()
  return (
    <section className={cn(room, "pt-24 md:pt-36")}>
      <SiteTitle id={id}>{title}</SiteTitle>
      <SiteText className="mt-4">{text}</SiteText>
      <div className={cn("mt-9", asForm)}>{children(id)}</div>
    </section>
  )
}

function Ask({ id, ...props }: { id: string; labelledBy: string; value: FormValue | undefined; onValueChange: (value: FormValue | undefined) => void }) {
  return <ParleyQuestion question={ask(id)} words={words} trial {...props} />
}

/* What the studio gets: the whole booking on one piece of paper. */
function Slip({ values }: { values: FormValues }) {
  const signed = values.rules as ParleySignatureValue | undefined
  const paid = values.deposit as Record<string, string> | undefined
  const done = [values.time, signed, paid].filter(Boolean).length
  return (
    <aside aria-label="The booking so far" className="bg-[#fdfbf5] p-8 text-[#17383f] shadow-[0_24px_60px_-18px_rgb(0_0_0/0.5)]">
      <p className="[font-family:'Bricolage_Grotesque_Variable',sans-serif] text-[30px] leading-none font-medium tracking-[-0.03em]">An hour at the wheel</p>
      <p className="mt-2 text-[16px]">Fernhill Studio</p>
      <dl className="mt-9 grid gap-7">
        <Line name="When">{values.time ? sayValue(ask("time"), values.time) : undefined}</Line>
        <Line name="Signed" tall>{signed && <ParleySignatureMark value={signed} className="h-16 max-w-full" />}</Line>
        <Line name="Deposit">{paid && `${sayMoney(Number(paid.amount), paid.currency)} paid`}</Line>
      </dl>
      <p role="status" className="mt-9 flex min-h-6 items-center gap-2 text-[16px] font-medium">
        {done === 3 ? <><CheckIcon aria-hidden play="none" className="size-5" />Booked. See you there.</> : done ? `${3 - done} to go` : "Nothing yet"}
      </p>
    </aside>
  )
}

function Line({ name, tall, children }: { name: string; tall?: boolean; children?: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[15px] text-[#4b646a]">{name}</dt>
      <dd className={cn("mt-1 flex items-end border-b border-dashed border-[#17383f]/50 pb-1.5 text-[19px] leading-snug font-medium", tall ? "min-h-19" : "min-h-9")}>{children || <span className="sr-only">Not yet</span>}</dd>
    </div>
  )
}

export { ParleySiteBookings }

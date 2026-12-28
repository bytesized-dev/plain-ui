"use client"

import * as React from "react"

import { nowIn, timesFrom, type FormQuestion } from "@/lib/form-model"
import { put, sayDay, type FormWords } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { ChevronLeftIcon } from "@/components/icons/chevron-left"
import { ChevronRightIcon } from "@/components/icons/chevron-right"
import { answerBox, answerInput } from "@/components/parley/ui/theme"
import { Spinner } from "@/components/ui/spinner"

/** The free times of these days, as yyyy-mm-ddThh:mm on the clock of the question. */
type ParleyTimes = (question: FormQuestion, from: string, days: number) => Promise<string[]>

const DAYS = 14
const step = "grid size-11 cursor-pointer place-items-center rounded-(--corner) border border-line-field text-brand hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus) disabled:cursor-default disabled:opacity-50 [&_svg]:size-5 rtl:[&_svg]:-scale-x-100"
const later = (day: string, days: number) => {
  const date = new Date(`${day}T12:00`)
  date.setDate(date.getDate() + days)
  return date.toLocaleDateString("sv-SE")
}

/** Picks a day, then a time that is still free. Two weeks at a time. */
function ParleyBooking({ question, value, onValueChange, onPicked, onTimes, trial, words, labelledBy, describedBy, invalid }: { question: FormQuestion; value?: string; onValueChange: (time?: string) => void; onPicked?: (time: string) => void; /** Asks your server. Without it, every time counts as free. */ onTimes?: ParleyTimes; trial?: boolean; words: FormWords; labelledBy?: string; describedBy?: string; invalid?: boolean }) {
  const name = React.useId()
  const { times } = question
  const zone = times?.zone ?? "UTC"
  const [today] = React.useState(() => nowIn(zone).slice(0, 10))
  const [from, setFrom] = React.useState(() => {
    /* Back on this question, it opens on the days of what was picked. */
    let start = today
    while (value && later(start, DAYS) <= value.slice(0, 10)) start = later(start, DAYS)
    return start
  })
  const [round, setRound] = React.useState(0)
  const [free, setFree] = React.useState<{ key: string; times?: string[] }>()
  const [picked, setPicked] = React.useState(value?.slice(0, 10))
  const pressed = React.useRef(false)
  const key = `${from}/${round}`
  const ask = React.useRef(() => Promise.resolve<string[]>([]))
  /* A time that was picked before and is gone now has to be picked again. */
  const drop = React.useRef<(found: string[]) => void>(() => {})
  React.useLayoutEffect(() => {
    drop.current = (found) => {
      if (value && value.slice(0, 10) >= from && value.slice(0, 10) < later(from, DAYS) && !found.includes(value)) onValueChange()
    }
    ask.current = async () => (onTimes && !trial ? onTimes(question, from, DAYS) : times ? timesFrom(times, from, DAYS) : [])
  })

  React.useEffect(() => {
    let here = true
    ask.current().then(
      (found) => {
        if (!here) return
        setFree({ key, times: found })
        drop.current(found)
      },
      () => here && setFree({ key })
    )
    return () => void (here = false)
  }, [key])

  const all = free?.key === key ? free.times : undefined
  const days = [...new Set(all?.map((time) => time.slice(0, 10)))]
  const day = picked && days.includes(picked) ? picked : days[0]
  const clock = (time: string) => sayDay(time, words, { hour: "numeric", minute: "2-digit" })

  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid max-w-2xl gap-4">
      <div className="flex items-center gap-2">
        <button type="button" aria-label={words.earlier} disabled={from <= today} onClick={() => setFrom(later(from, -DAYS))} className={step}><ChevronLeftIcon play="none" /></button>
        <button type="button" aria-label={words.later} disabled={from >= later(today, DAYS * 12)} onClick={() => setFrom(later(from, DAYS))} className={step}><ChevronRightIcon play="none" /></button>
        <p role="status" className="ms-1 text-[15px] text-ink-2">
          {new Intl.DateTimeFormat(words.locale, { month: "short", day: "numeric" }).formatRange(new Date(`${from}T12:00`), new Date(`${later(from, DAYS - 1)}T12:00`))}
        </p>
      </div>
      {free?.key !== key ? (
        <p className="grid min-h-48 place-items-center"><Spinner className="size-5" label={words.loadingTimes} /></p>
      ) : !all ? (
        <div role="alert" className="flex min-h-24 flex-wrap items-center gap-3 rounded-(--corner) bg-fill p-4">
          {words.timesFailed}
          <button type="button" onClick={() => setRound(round + 1)} className="min-h-10 cursor-pointer font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-(--focus)">{words.tryAgain}</button>
        </div>
      ) : !day ? (
        <p className="min-h-24 rounded-(--corner) bg-fill p-4">{words.noTimes}</p>
      ) : (
        <>
          <div role="radiogroup" aria-label={words.day} className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2">
            {days.map((one) => (
              <label key={one} className={cn(answerBox, "flex-col justify-center gap-0.5 px-1 text-center")}>
                <input type="radio" name={`${name}-day`} aria-label={sayDay(one, words, { weekday: "long", day: "numeric", month: "long" })} className={answerInput} checked={one === day} onChange={() => setPicked(one)} />
                <span className="text-[13px]">{sayDay(one, words, { weekday: "short" })}</span>
                <span className="font-semibold tabular-nums">{Number(one.slice(8))}</span>
              </label>
            ))}
          </div>
          <div role="radiogroup" aria-label={words.time} aria-invalid={invalid || undefined} onPointerDown={() => void (pressed.current = true)} onKeyDown={() => void (pressed.current = false)} className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
            {all.filter((time) => time.startsWith(day)).map((time) => (
              <label key={time} className={cn(answerBox, "justify-center px-2 font-medium tabular-nums")}>
                <input
                  type="radio"
                  name={`${name}-time`}
                  className={answerInput}
                  aria-label={clock(time)}
                  checked={time === value}
                  onChange={() => {
                    onValueChange(time)
                    if (pressed.current) onPicked?.(time)
                  }}
                />
                {clock(time)}
              </label>
            ))}
          </div>
        </>
      )}
      <p className="text-[14px] text-ink-2">{put(words.zone, { zone: zone.replaceAll("_", " ") })}</p>
    </div>
  )
}

export { ParleyBooking, type ParleyTimes }

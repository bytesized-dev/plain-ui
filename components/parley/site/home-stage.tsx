"use client"

import * as React from "react"

import type { FormAnswer, FormContent } from "@/lib/form-model"
import { ParleyAnswerTable } from "@/components/parley/blocks/answer-table"
import { ParleyPlayer } from "@/components/parley/blocks/player"
import { ParleyBuilderScreen } from "@/components/parley/screens/builder-screen"
import { calm, SitePhone, SiteWindow } from "@/components/parley/site/parts"
import { answersTo, contentOf, formOf, makeAnswer } from "@/components/parley/site/sample"
import { ParleySegment } from "@/components/parley/ui/segment"

/* What the form answers by itself, until someone takes over: the ids of the choices, or a text. */
const PLAY: Record<string, string[][]> = {
  clay: [["bowl"], ["wheel"], ["laugh"]],
  quiz: [["wedge"], ["no"], ["leather"], ["=2"], ["bisque"]],
  workshop: [["5"], ["=pace:2", "=help:2", "=room:1"], ["=Wet hands, dry clay"], []],
  next: [["a", "b"], ["=34"], []],
}

/**
 * A form on a phone beside the app that it is made in. What someone writes in the app is on the phone at once, and what
 * someone answers on the phone is in the app. It answers itself until someone touches it.
 */
function HomeStage({ form, touched, onTouch, onNext }: { form: string; /** Someone took over, so nothing plays any more. */ touched: boolean; onTouch: () => void; /** It is done with this form, and the next one can come. */ onNext: () => void }) {
  return <Stage key={form} {...{ form, touched, onTouch, onNext }} />
}

function Stage({ form, touched, onTouch, onNext }: React.ComponentProps<typeof HomeStage>) {
  const [content, setContent] = React.useState<FormContent>(() => contentOf(form))
  const [answers, setAnswers] = React.useState<FormAnswer[]>(() => answersTo(form))
  const [selected, select] = React.useState(() => content.questions[0].id)
  const [view, setView] = React.useState<"questions" | "answers">("questions")
  const stage = React.useRef<HTMLDivElement>(null)
  const phone = React.useRef<HTMLDivElement>(null)
  const next = React.useRef(onNext)
  React.useLayoutEffect(() => void (next.current = onNext))

  React.useEffect(() => {
    if (touched || calm()) return
    const script = PLAY[form] ?? []
    let step = 0
    let seen = false
    let timer: number
    const watch = new IntersectionObserver(([one]) => void (seen = one.isIntersecting), { threshold: 0.25 })
    watch.observe(stage.current!)
    const wait = (ms: number, then: () => void) => void (timer = window.setTimeout(() => (seen && !document.hidden ? then() : wait(600, then)), ms))
    const turn = () => {
      const page = phone.current?.querySelector("form")
      if (!page) return wait(5200, () => next.current())
      const picks = script[step++] ?? []
      let n = 0
      const pick = () => {
        const one = picks[n++]
        if (one === undefined) return wait(500, send)
        answer(page, one)
        wait(380, pick)
      }
      pick()
    }
    const send = () => {
      const page = phone.current?.querySelector("form")
      page?.requestSubmit()
      wait(1700, again)
    }
    /* A quiz says first if it was right. */
    const again = () => {
      const page = phone.current?.querySelector("form")
      if (page?.querySelector("[data-mark]")) page.requestSubmit()
      wait(900, turn)
    }
    wait(1500, turn)
    return () => (window.clearTimeout(timer), watch.disconnect())
  }, [form, touched])

  /* A first press on the phone counts, also when it was still playing. */
  function takeOver(event: React.MouseEvent) {
    /* Its own hand clicks too. */
    if (touched || !event.nativeEvent.isTrusted) return
    onTouch()
    const { clientX, clientY } = event
    requestAnimationFrame(() => {
      const hit = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("input, textarea, select, button")
      hit?.focus({ preventScroll: true })
      if (hit && !hit.matches("input[type=text], input[type=email], textarea, select")) hit.click()
    })
  }

  const { theme } = content
  return (
    <div ref={stage} onFocus={() => touched || onTouch()} style={{ background: theme.page }} className="relative overflow-hidden rounded-[28px] px-3 pt-3 transition-colors duration-700 sm:px-8 sm:pt-8 xl:min-h-[788px] xl:p-6 min-[1440px]:min-h-[836px] min-[1440px]:p-12">
      <div className="flex items-start justify-center gap-10 xl:gap-6 min-[1440px]:gap-10 max-xl:flex-col-reverse max-xl:items-center">
        <SiteWindow
          label={`The app, with the form ${formOf(form).name}`}
          name={formOf(form).name}
          onPointerDown={() => touched || onTouch()}
          bar={<ParleySegment label="Show" options={[{ value: "questions", label: "Questions" }, { value: "answers", label: `Answers ${answers.length}` }]} value={view} onValueChange={setView} />}
          className="h-[740px] w-full flex-1 self-stretch max-xl:h-[620px] max-xl:max-w-full max-xl:rounded-b-none max-xl:border-b-0"
        >
          {view === "questions" ? (
            <ParleyBuilderScreen content={content} selected={selected} onSelect={select} onEdit={setContent} className="xl:[&>div.grid]:grid-cols-[200px_minmax(0,1fr)_230px] min-[1440px]:[&>div.grid]:grid-cols-[250px_minmax(0,1fr)_270px]" />
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <ParleyAnswerTable
                content={content}
                answers={answers}
                onOpen={() => {}}
                onChange={(ids, change) => setAnswers((now) => now.map((one) => (ids.includes(one.id) ? { ...one, ...change } : one)))}
                onTag={(ids, tag) => setAnswers((now) => now.map((one) => (ids.includes(one.id) ? { ...one, tags: [...new Set([...(one.tags ?? []), tag])] } : one)))}
                onDelete={(ids) => setAnswers((now) => now.filter((one) => !ids.includes(one.id)))}
              />
            </div>
          )}
        </SiteWindow>
        <div ref={phone} onPointerMove={(event) => event.pointerType === "mouse" && !touched && onTouch()} onClick={takeOver} className="shrink-0">
          <SitePhone inert={!touched || undefined} role="group" aria-label="The same form on a phone" className="max-sm:w-[300px]">
            <ParleyPlayer
              content={content}
              trial
              onStep={(_, at) => select(at)}
              onFinish={(answer) => {
                setAnswers((now) => [makeAnswer(form, content, answer), ...now])
                setView("answers")
              }}
              onRestart={() => (setView("questions"), select(content.questions[0]?.id ?? ""))}
            />
          </SitePhone>
        </div>
      </div>
    </div>
  )
}

/* Answers the way a hand does, so the form on the phone is the real one and not a film of it. */
function answer(page: HTMLFormElement, what: string) {
  if (!what.startsWith("=")) return page.querySelector<HTMLElement>(`[data-pick="${CSS.escape(what)}"]`)?.click()
  const text = what.slice(1)
  const [row, column] = text.split(":")
  const cell = column && [...page.querySelectorAll<HTMLInputElement>("input[type=radio]")].filter((one) => one.name.endsWith(`-${row}`))[Number(column)]
  if (cell) return cell.click()
  const field = page.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("[data-answer], input, textarea, select")
  if (!field) return
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")!.set!.call(field, text)
  field.dispatchEvent(new Event(field.matches("select") ? "change" : "input", { bubbles: true }))
}

export { HomeStage }

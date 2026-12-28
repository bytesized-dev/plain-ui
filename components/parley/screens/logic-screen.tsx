"use client"

import * as React from "react"

import { nameIn, sayPlace, type FormContent, type FormQuestion } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyActs } from "@/components/parley/blocks/acts"
import { ParleyMap } from "@/components/parley/blocks/map"
import { ParleyQuizSetup } from "@/components/parley/blocks/quiz-setup"
import { ParleyRules } from "@/components/parley/blocks/rules"
import { ParleyLinkValues, ParleyVariables } from "@/components/parley/blocks/variables"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyViews } from "@/components/parley/ui/views"

type ParleyLogicView = "map" | "quiz" | "variables" | "link"
const VIEWS: { value: ParleyLogicView; label: string }[] = [
  { value: "map", label: "Map" },
  { value: "quiz", label: "Quiz" },
  { value: "variables", label: "Variables" },
  { value: "link", label: "From the link" },
]
const ABOUT: Record<Exclude<ParleyLogicView, "map">, { title: string; text: string }> = {
  quiz: { title: "Quiz", text: "Count right answers or points, or find the type of someone." },
  variables: { title: "Variables", text: "Numbers and texts that change with the answers." },
  link: { title: "Values from the link", text: "What you already know about someone before they start." },
}

/** Where people go and what is counted on the way: the map of all paths, a quiz, variables, and values from the link. */
function ParleyLogicScreen({ content, link, view, onViewChange, selected, onSelect, onEdit, onQuestions, className }: { content: FormContent; /** The link of the form, for examples. */ link: string; view: ParleyLogicView; onViewChange: (view: ParleyLogicView) => void; /** The id of a question or an ending. */ selected?: string; onSelect: (id: string) => void; onEdit: (content: FormContent, key?: string) => void; /** Goes to where questions are written. */ onQuestions?: () => void; className?: string }) {
  const at = content.questions.findIndex((one) => one.id === selected)
  const question = content.questions[at]
  const ending = content.endings.find((one) => one.id === selected)
  const side = React.useRef<HTMLElement>(null)
  /* On a phone the settings take the place of the map, and the focus goes along. */
  const pressed = React.useRef(false)
  const root = React.useRef<HTMLDivElement>(null)
  const last = React.useRef("")
  React.useEffect(() => {
    if (pressed.current && window.matchMedia("(max-width: 1023px)").matches) side.current?.focus()
    pressed.current = false
    /* And back again, to the card they came from. */
    if (selected) last.current = selected
    else if (last.current) {
      root.current?.querySelector<HTMLElement>(`[data-map-part="${CSS.escape(last.current)}"]`)?.focus()
      last.current = ""
    }
  }, [selected])
  const editQuestion = (change: Partial<FormQuestion>, key?: string) => onEdit({ ...content, questions: content.questions.map((one) => (one.id === selected ? { ...one, ...change } : one)) }, key && `${selected}-${key}`)
  const open = !!question || !!ending

  return (
    <div ref={root} className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}>
      <ParleyViews options={VIEWS} value={view} onValueChange={onViewChange} />
      {view !== "map" ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid w-full max-w-[760px] gap-6 px-4 pt-6 pb-14 md:px-8 md:pt-8">
            <header>
              <h2 className="text-[22px] font-medium tracking-[-0.01em]">{ABOUT[view].title}</h2>
              <p className="text-[15px] text-ink-2">{ABOUT[view].text}</p>
            </header>
            {view === "quiz" ? <ParleyQuizSetup content={content} onEdit={onEdit} /> : view === "variables" ? <ParleyVariables content={content} onEdit={onEdit} /> : <ParleyLinkValues content={content} link={link} onEdit={onEdit} />}
          </div>
        </div>
      ) : !content.questions.length ? (
        <ParleyEmpty title="Nothing on the map yet" art={<ParleyArt src="art:tiles" />} className="m-auto" action={onQuestions && <ParleyButton onClick={onQuestions}>Write the questions</ParleyButton>}>
          Your questions show up here, with a line for each way through them.
        </ParleyEmpty>
      ) : (
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_344px]">
          <ParleyMap
            content={content}
            selected={selected}
            onSelect={(id) => {
              pressed.current = true
              onSelect(id)
            }}
            className={cn("h-full", open && "max-lg:hidden")}
          />
          <aside ref={side} tabIndex={-1} aria-label={question ? `After question ${at + 1}` : "What happens"} className={cn("grid min-h-0 content-start gap-5 overflow-y-auto border-line p-4 outline-none max-lg:pb-10 lg:border-s", !open && "max-lg:hidden")}>
            {open && (
              <ParleyButton kind="quiet" size="sm" className="w-fit lg:hidden" onClick={() => onSelect("")}>
                <ArrowLeftIcon />
                Back to the map
              </ParleyButton>
            )}
            {question ? (
              <>
                <h2 className="text-[15px] font-semibold wrap-anywhere">
                  {at + 1}. {nameIn(question.title, content) || "A question with no words"}
                </h2>
                <section className="grid gap-3">
                  <h3 className="text-[13px] font-medium text-ink-2">Where they go</h3>
                  <ParleyRules key={question.id} content={content} question={question} onQuestion={editQuestion} />
                </section>
                <section className="grid gap-3 border-t border-line pt-5">
                  <h3 className="text-[13px] font-medium text-ink-2">What else happens</h3>
                  <ParleyActs key={question.id} content={content} question={question} onQuestion={editQuestion} />
                </section>
              </>
            ) : ending ? (
              <>
                <h2 className="text-[15px] font-semibold wrap-anywhere">{nameIn(ending.title, content) || "An ending with no words"}</h2>
                <p className="text-ink-2">{sayComing(content, ending.id)}</p>
              </>
            ) : (
              <p className="text-ink-2">Press a question to say where people go after it, and what is counted.</p>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}

/** Who comes to an ending, in one line. */
function sayComing(content: FormContent, id: string) {
  const from = content.questions.filter((one) => one.next === id || one.rules?.some((rule) => rule.goTo === id)).map((one) => sayPlace(content, one.id))
  const rest = content.quiz ? "The quiz sends people here too." : content.endings[0].id === id ? "Everyone who gets to the last question comes here." : ""
  return [from.length ? `People come here from ${from.join(" and ")}.` : "", rest].filter(Boolean).join(" ") || "Nobody comes here yet. Let a rule of a question lead to it."
}

export { ParleyLogicScreen, type ParleyLogicView }

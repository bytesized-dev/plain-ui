"use client"

import { aboutIn, HIDDEN, makeId, nameIn, sayAct, sayPlace, sayRule, type FormContent, type FormQuestion, type FormRule, type FormTest } from "@/lib/form-model"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { MapIcon } from "@/components/icons/map"
import { PlusIcon } from "@/components/icons/plus"
import { XIcon } from "@/components/icons/x"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyDialog } from "@/components/parley/ui/dialog"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleySelect, type ParleyOption } from "@/components/parley/ui/select"

const short = (text: string, most = 44) => (text.length > most ? `${text.slice(0, most).trimEnd()}…` : text)

/** Where a jump from this question can go: every later question, and every ending. */
function placesAfter(content: FormContent, id: string): ParleyOption[] {
  const at = content.questions.findIndex((one) => one.id === id)
  return [
    ...content.questions.flatMap((one, n) => (n > at ? [{ value: one.id, label: `${n + 1}. ${short(nameIn(one.title, content) || "Question")}` }] : [])),
    ...content.endings.map((one) => ({ value: one.id, label: `Ending: ${short(nameIn(one.title, content) || "Ending")}` })),
  ]
}

const NEXT = "next"

/** What can be looked at after this question, or after the whole form: its answer, every one before it, the points, the variables and the values from the link. */
function aboutsAt(content: FormContent, id?: string): ParleyOption[] {
  const at = id === undefined ? content.questions.length : content.questions.findIndex((one) => one.id === id)
  const points = !!content.quiz || content.questions.some((one) => one.options?.some((option) => option.points) || one.acts?.some((act) => act.about === "score"))
  return [
    ...content.questions.slice(0, at + 1).filter((one) => one.kind !== "statement").map((one) => ({ value: one.id, label: one.id === id ? "This answer" : `${content.questions.indexOf(one) + 1}. ${short(nameIn(one.title, content) || "Question", 32)}` })).reverse(),
    ...(points ? [{ value: "score", label: "The points so far" }] : []),
    ...(content.variables ?? []).map((one) => ({ value: one.id, label: one.name || "A variable with no name" })),
    ...content.hidden.map((name) => ({ value: HIDDEN + name, label: `${name}, from the link` })),
  ]
}

const startTest = (content: FormContent, id: string): FormTest => {
  const about = aboutIn(content, id)!
  return { about: id, is: about.tests[0].is, value: about.values?.[0]?.value ?? "" }
}

/**
 * What happens after a question. Each rule reads as a sentence: when this is so,
 * go there. The first one that fits wins, and everyone else goes where the last
 * line says.
 */
function ParleyRules({ content, question, onQuestion }: { content: FormContent; question: FormQuestion; /** Gets what changed, and a key that is the same while one text is typed. */ onQuestion: (change: Partial<FormQuestion>, key?: string) => void }) {
  const at = content.questions.findIndex((one) => one.id === question.id)
  const rules = question.rules ?? []
  const places = placesAfter(content, question.id)
  const abouts = aboutsAt(content, question.id)
  const setRules = (next: FormRule[], key?: string) => onQuestion({ rules: next.length ? next : undefined }, key)
  const editRule = (id: string, change: Partial<FormRule>, key?: string) => setRules(rules.map((one) => (one.id === id ? { ...one, ...change } : one)), key)

  return (
    <div className="grid gap-4">
      {rules.map((rule, n) => (
        <section key={rule.id} aria-label={`Rule ${n + 1}`} className="grid gap-2.5 rounded-[14px] bg-fill p-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">{n ? "Or when" : "When"}</h3>
            <ParleyIconButton label={`Delete rule ${n + 1}`} size="sm" onClick={() => setRules(rules.filter((one) => one.id !== rule.id))} className="-me-1 size-7">
              <XIcon />
            </ParleyIconButton>
          </div>
          <ParleyTests content={content} abouts={abouts} tests={rule.tests} match={rule.match} onTests={(change, key) => editRule(rule.id, change, key && `${rule.id}-${key}`)} />
          <div className="flex items-center gap-2">
            <ArrowRightIcon aria-hidden play="none" className="size-4 shrink-0 text-ink-2" />
            <ParleySelect label={`Rule ${n + 1} goes to`} options={places} value={rule.goTo} onValueChange={(goTo) => editRule(rule.id, { goTo })} className="w-full flex-1" />
          </div>
        </section>
      ))}
      <ParleyButton kind="outline" disabled={!abouts.length} onClick={() => setRules([...rules, { id: makeId("rule"), match: "all", tests: [startTest(content, abouts[0].value)], goTo: places.at(-1)!.value }])}>
        <PlusIcon />
        Add a rule
      </ParleyButton>
      <ParleySelect
        show
        label={rules.length ? "Everyone else goes to" : "Then everyone goes to"}
        options={[{ value: NEXT, label: at < content.questions.length - 1 ? "The next question" : "The first ending" }, ...places]}
        value={question.next ?? NEXT}
        onValueChange={(next) => onQuestion({ next: next === NEXT ? undefined : next })}
      />
      <p className="text-[13px] leading-snug text-ink-2">A form only goes forward, so nobody can get stuck in a circle.</p>
    </div>
  )
}

/** The tests of a rule or a step, one under the other, and a button for one more. */
function ParleyTests({ content, abouts, tests, match, onTests }: { content: FormContent; abouts: ParleyOption[]; tests: FormTest[]; match: FormRule["match"]; onTests: (change: { tests: FormTest[]; match?: FormRule["match"] }, key?: string) => void }) {
  return (
    <>
      {tests.map((test, m) => (
        <Test
          key={m}
          test={test}
          content={content}
          abouts={abouts}
          first={m === 0}
          match={match}
          onMatch={() => onTests({ tests, match: match === "all" ? "any" : "all" })}
          onTest={(next, key) => onTests({ tests: tests.with(m, next) }, key ? String(m) : undefined)}
          onAbout={(about) => onTests({ tests: tests.with(m, startTest(content, about)) })}
          onRemove={tests.length > 1 ? () => onTests({ tests: tests.toSpliced(m, 1) }) : undefined}
        />
      ))}
      <ParleyButton kind="quiet" size="sm" className="w-fit" onClick={() => onTests({ tests: [...tests, startTest(content, abouts[0].value)] })}>
        <PlusIcon />
        Look at one more thing
      </ParleyButton>
    </>
  )
}

function Test({ test, content, abouts, first, match, onMatch, onTest, onAbout, onRemove }: { test: FormTest; content: FormContent; abouts: ParleyOption[]; first: boolean; match: FormRule["match"]; onMatch: () => void; onTest: (test: FormTest, key?: boolean) => void; onAbout: (id: string) => void; onRemove?: () => void }) {
  const about = aboutIn(content, test.about)
  const { tests = [], values } = about ?? {}
  const needsValue = test.is !== "answered" && test.is !== "empty"
  const isNumber = !values && !!about?.numeric
  return (
    <div className="grid gap-1.5">
      {!first && (
        <button type="button" onClick={onMatch} aria-label={match === "all" ? "Both must be true. Press for either one" : "Either one is enough. Press for both"} className="w-fit cursor-pointer rounded-md bg-(--tint) px-2 py-0.5 text-[13px] font-medium text-(--tint-ink) focus-ring">
          {match === "all" ? "and" : "or"}
        </button>
      )}
      <div className="flex gap-1.5">
        <ParleySelect label="What to look at" placeholder="Pick a question" options={abouts} value={test.about} onValueChange={onAbout} className="w-full flex-1" />
        {onRemove && (
          <ParleyIconButton label="Take this out" onClick={onRemove}>
            <XIcon />
          </ParleyIconButton>
        )}
      </div>
      {about && (
        <div className={cn("grid gap-1.5", needsValue && "grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")}>
          <ParleySelect label="How" options={tests.map(({ is, label }) => ({ value: is, label }))} value={test.is} onValueChange={(is) => onTest({ ...test, is: is as FormTest["is"], value: is === "answered" || is === "empty" ? "" : test.value || (values?.[0]?.value ?? "") })} className="w-full" />
          {needsValue &&
            (values ? (
              <ParleySelect label="Which answer" options={values.map((one) => ({ ...one, label: one.label || "A choice with no words" }))} value={test.value} onValueChange={(value) => onTest({ ...test, value })} className="w-full" />
            ) : (
              <ParleyField hideLabel label="Value" inputMode={isNumber ? "decimal" : undefined} placeholder={isNumber ? "0" : "words"} value={test.value} onChange={(event) => onTest({ ...test, value: isNumber ? event.target.value.replace(/[^\d.,-]/g, "") : event.target.value }, true)} />
            ))}
        </div>
      )}
    </div>
  )
}

/** Every rule of a form in one list, so a wrong turn is found by reading it. */
function ParleyPaths({ open, onOpenChange, content, onSelect, onMap }: { open: boolean; onOpenChange: (open: boolean) => void; content: FormContent; /** Opens the question a rule belongs to. */ onSelect: (id: string) => void; /** Shows the same as a map. */ onMap?: () => void }) {
  const jumps = content.questions.filter((question) => question.rules?.length || question.next || question.acts?.length)
  const reached = new Set([content.endings[0].id, ...content.questions.flatMap((question) => [...(question.rules ?? []).map((rule) => rule.goTo), question.next])])
  const alone = content.quiz ? [] : content.endings.filter((ending) => !reached.has(ending.id))
  return (
    <ParleyDialog open={open} onOpenChange={onOpenChange} title="All paths" description="Where each answer leads. A question that is not here goes to the one below it." className="max-w-[600px]">
      {onMap && (
        <ParleyButton kind="outline" size="sm" className="mb-4 w-fit" onClick={onMap}>
          <MapIcon />
          See it as a map
        </ParleyButton>
      )}
      {jumps.length === 0 && <p className="rounded-[14px] bg-fill p-4 text-ink-2">Everyone gets every question, in order. Add a rule under “Then” of a question to change that.</p>}
      <ol className="grid gap-3">
        {jumps.map((question) => (
          <li key={question.id}>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false)
                onSelect(question.id)
              }}
              className="grid w-full cursor-pointer gap-1.5 rounded-[14px] border border-line p-3.5 text-start hover:bg-hover focus-ring"
            >
              <span className="font-medium">
                {content.questions.indexOf(question) + 1}. {nameIn(question.title, content)}
              </span>
              {question.rules?.map((rule) => (
                <span key={rule.id} className="text-ink-2">
                  {sayRule(content, rule)}
                </span>
              ))}
              {question.acts?.map((act) => (
                <span key={act.id} className="text-ink-2">
                  {sayAct(content, act)}
                </span>
              ))}
              <span className="text-ink-2">
                {question.rules?.length ? "Everyone else goes" : "Everyone goes"} to {question.next ? sayPlace(content, question.next) : "the next one"}.
              </span>
            </button>
          </li>
        ))}
      </ol>
      {alone.map((ending) => (
        <p key={ending.id} className="mt-3 rounded-[14px] bg-warn/12 p-3.5">
          Nobody reaches the ending “{nameIn(ending.title, content)}”. No rule leads to it.
        </p>
      ))}
    </ParleyDialog>
  )
}

export { aboutsAt, ParleyPaths, ParleyRules, ParleyTests, startTest }

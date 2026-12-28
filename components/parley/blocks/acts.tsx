"use client"

import { isNumeric, makeId, nameIn, type FormAct, type FormContent, type FormQuestion } from "@/lib/form-model"
import { PlusIcon } from "@/components/icons/plus"
import { XIcon } from "@/components/icons/x"
import { aboutsAt, ParleyTests, startTest } from "@/components/parley/blocks/rules"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyField } from "@/components/parley/ui/field"
import { ParleySelect, type ParleyOption } from "@/components/parley/ui/select"

const TYPED = "typed"
const DOES: { value: FormAct["does"]; label: string }[] = [
  { value: "add", label: "Add" },
  { value: "take", label: "Take away" },
  { value: "times", label: "Multiply by" },
  { value: "set", label: "Set to" },
]

/** What else happens after a question: points and variables that change, and tags for the answer. */
function ParleyActs({ content, question, onQuestion }: { content: FormContent; question: FormQuestion; /** Gets what changed, and a key that is the same while one text is typed. */ onQuestion: (change: Partial<FormQuestion>, key?: string) => void }) {
  const acts = question.acts ?? []
  const abouts = aboutsAt(content, question.id)
  const targets: ParleyOption[] = [{ value: "score", label: "The points" }, ...(content.variables ?? []).map((one) => ({ value: one.id, label: one.name || "A variable with no name" }))]
  /* A step can count with an answer that is a number, or with a value from the link. */
  const numbers: ParleyOption[] = [
    { value: TYPED, label: "A number" },
    ...content.questions.slice(0, content.questions.indexOf(question) + 1).filter((one) => isNumeric(one.kind)).map((one) => ({ value: `{{${one.id}}}`, label: one.id === question.id ? "This answer" : `Answer ${content.questions.indexOf(one) + 1}: ${nameIn(one.title, content)}` })).reverse(),
    ...(content.variables ?? []).filter((one) => one.kind === "number").map((one) => ({ value: `{{${one.id}}}`, label: one.name })),
    ...content.hidden.map((name) => ({ value: `{{${name}}}`, label: `${name}, from the link` })),
  ]
  const set = (next: FormAct[], key?: string) => onQuestion({ acts: next.length ? next : undefined }, key)
  const edit = (id: string, change: Partial<FormAct>, key?: string) => set(acts.map((one) => (one.id === id ? { ...one, ...change } : one)), key && `${id}-${key}`)
  const add = (act: Pick<FormAct, "does" | "about" | "value">) => set([...acts, { id: makeId("act"), match: "all", tests: [], ...act }])

  return (
    <div className="grid gap-3">
      {acts.map((act, n) => {
        const typed = !numbers.some((one) => one.value === act.value)
        const isText = content.variables?.find((one) => one.id === act.about)?.kind === "text"
        return (
          <section key={act.id} aria-label={`Step ${n + 1}`} className="grid gap-2.5 rounded-[14px] bg-fill p-3">
            <div className="flex items-center justify-between gap-2">
              <ParleySelect
                label={`Step ${n + 1} is done`}
                options={[{ value: "always", label: "Always" }, { value: "when", label: "Only when" }]}
                value={act.tests.length ? "when" : "always"}
                disabled={!abouts.length}
                onValueChange={(next) => edit(act.id, { tests: next === "when" ? [startTest(content, abouts[0].value)] : [] })}
                className="w-36"
              />
              <ParleyIconButton label={`Delete step ${n + 1}`} size="sm" onClick={() => set(acts.filter((one) => one.id !== act.id))} className="-me-1 size-7">
                <XIcon />
              </ParleyIconButton>
            </div>
            {act.tests.length > 0 && <ParleyTests content={content} abouts={abouts} tests={act.tests} match={act.match} onTests={(change, key) => edit(act.id, change, key)} />}
            {act.does === "tag" ? (
              <ParleyField label="Give the tag" maxLength={30} placeholder="Such as Big order" value={act.value} onChange={(event) => edit(act.id, { value: event.target.value }, "value")} />
            ) : (
              <>
                <ParleySelect
                  show
                  label="Change"
                  options={targets}
                  value={act.about}
                  onValueChange={(about) => {
                    const text = content.variables?.find((one) => one.id === about)?.kind === "text"
                    edit(act.id, { about, ...(text !== isText && { does: text ? "set" : "add", value: text ? "" : "1" }) })
                  }}
                />
                {isText ? (
                  <ParleyField label="Set to" maxLength={200} value={act.value} onChange={(event) => edit(act.id, { value: event.target.value }, "value")} />
                ) : (
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5">
                    <ParleySelect label="What to do with it" options={DOES} value={act.does} onValueChange={(does) => edit(act.id, { does: does as FormAct["does"] })} className="w-full" />
                    <ParleySelect label="How much" options={numbers} value={typed ? TYPED : act.value} onValueChange={(value) => edit(act.id, { value: value === TYPED ? "1" : value })} className="w-full" />
                    {typed && <ParleyField hideLabel label="The number" inputMode="decimal" className="col-span-2" value={act.value} onChange={(event) => edit(act.id, { value: event.target.value.replace(/[^\d.,-]/g, "") }, "value")} />}
                  </div>
                )}
              </>
            )}
          </section>
        )
      })}
      <div className="flex flex-wrap gap-2">
        <ParleyButton kind="outline" size="sm" onClick={() => add({ does: "add", about: content.variables?.find((one) => one.kind === "number")?.id ?? "score", value: "1" })}>
          <PlusIcon />
          Change a number
        </ParleyButton>
        <ParleyButton kind="outline" size="sm" onClick={() => add({ does: "tag", about: "", value: "" })}>
          <PlusIcon />
          Give a tag
        </ParleyButton>
      </div>
    </div>
  )
}

export { ParleyActs }

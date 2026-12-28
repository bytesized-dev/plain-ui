"use client"

import * as React from "react"

import type { FormContent } from "@/lib/form-model"
import { FORM_LANGUAGES, FORM_WORDS, lostIn, wordsFor, type FormWord } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { RotateCcwIcon } from "@/components/icons/rotate-ccw"
import { ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyField, ParleySearch } from "@/components/parley/ui/field"
import { ParleySegment } from "@/components/parley/ui/segment"

/** Every fixed word of a form, from the buttons to the errors. An empty field uses ours, in the language of the form. */
function ParleyOwnWords({ content, onEdit, className }: { content: FormContent; onEdit: (content: FormContent, key?: string) => void; className?: string }) {
  const [show, setShow] = React.useState<"used" | "all">("used")
  const [query, setQuery] = React.useState("")
  const ours = wordsFor(content.language)
  const own = content.words ?? {}
  const asked = query.trim().toLowerCase()
  /* What was found when they searched stays, also while its text is changed. */
  const [searched, setSearched] = React.useState(own)
  const kinds = new Set(content.questions.map((one) => one.kind))
  const groups = FORM_WORDS.filter((group) => show === "all" || asked || (group.quiz ? !!content.quiz : !group.kinds || group.kinds.some((kind) => kinds.has(kind))))
    .map((group) => ({ ...group, words: group.words.filter((word) => !asked || `${ours[word]} ${searched[word] ?? ""}`.toLowerCase().includes(asked)) }))
    .filter((group) => group.words.length)

  function write(word: FormWord, text: string) {
    const rest = Object.fromEntries(Object.entries(own).filter(([one]) => one !== word))
    const words = text ? { ...rest, [word]: text } : rest
    onEdit({ ...content, words: Object.keys(words).length ? words : undefined }, `word-${word}`)
  }

  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-6", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <ParleySearch label="Find a word" className="min-w-52 flex-1" value={query} onChange={(event) => (setQuery(event.target.value), setSearched(own))} />
        <ParleySegment label="Which words" options={[{ value: "used", label: "In this form" }, { value: "all", label: "All" }]} value={show} onValueChange={setShow} />
      </div>
      {groups.map((group) => (
        <section key={group.title} aria-label={group.title} className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
          <h3 className="text-[15px] font-semibold">{group.title}</h3>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-4 sm:grid-cols-2">
            {group.words.map((word) => {
              const text = own[word]
              const lost = text ? lostIn(word, text, content.language) : []
              return (
                <div key={word} className="flex items-end gap-1">
                  <ParleyField
                    className="flex-1"
                    label={ours[word]}
                    lang={content.language}
                    placeholder="Write your own"
                    maxLength={200}
                    value={text ?? ""}
                    error={lost.length ? `Keep ${lost.join(" and ")} in it. The form puts the right words there.` : undefined}
                    onChange={(event) => write(word, event.target.value)}
                  />
                  {text !== undefined && (
                    <ParleyIconButton
                      label={`Use "${ours[word]}" again`}
                      className={cn(lost.length > 0 && "self-start mt-[26px]")}
                      onClick={(event) => {
                        event.currentTarget.parentElement?.querySelector("input")?.focus()
                        write(word, "")
                      }}
                    >
                      <RotateCcwIcon />
                    </ParleyIconButton>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
      {!groups.length && <p className="py-8 text-center text-ink-2">No word of the form has that in it.</p>}
      <p className="text-[13px] text-ink-2">
        These words are in {FORM_LANGUAGES.find((one) => one.value === content.language)?.label ?? content.language}. You pick the language on the Look page.
      </p>
    </div>
  )
}

export { ParleyOwnWords }

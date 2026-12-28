"use client"

import * as React from "react"

import { attempt, followLink, type SaveAnswer } from "@/lib/block-utils"
import { readQuestions, type FormQuestion } from "@/lib/form-model"
import { ClipboardIcon } from "@/components/icons/clipboard"
import { LayoutIcon } from "@/components/icons/layout"
import { PlusIcon } from "@/components/icons/plus"
import { SparklesIcon } from "@/components/icons/sparkles"
import { XIcon } from "@/components/icons/x"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyField, ParleyTextArea } from "@/components/parley/ui/field"
import { ParleyKind, kindInfo } from "@/components/parley/ui/kind"
import { FieldError } from "@/components/ui/field"

type Way = "blank" | "describe" | "paste"

const WAYS: { id: Way; title: string; text: string; icon: React.ReactNode }[] = [
  { id: "describe", title: "Say what you want to know", text: "One sentence. You get a first version to change.", icon: <SparklesIcon /> },
  { id: "paste", title: "Paste your questions", text: "From a document or an email. One line for each.", icon: <ClipboardIcon /> },
  { id: "blank", title: "Start empty", text: "You add the questions one by one.", icon: <PlusIcon /> },
]

/** How a new form starts: described in words, from questions that are pasted, empty, or from a template. */
function ParleyStartScreen({ templatesHref, closeHref, onNavigate, onBlank, onDescribe, onPaste, defaultWay = "describe" }: { templatesHref: string; closeHref: string; onNavigate?: (href: string) => void; onBlank: (name: string) => SaveAnswer; onDescribe: (words: string) => SaveAnswer; onPaste: (name: string, questions: FormQuestion[]) => SaveAnswer; defaultWay?: Way }) {
  const [way, setWay] = React.useState<Way>(defaultWay)
  const [name, setName] = React.useState("")
  const [words, setWords] = React.useState("")
  const [text, setText] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState("")
  const questions = React.useMemo(() => readQuestions(text), [text])

  async function make(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    if (way === "describe" && words.trim().length < 8) return setError("Say a little more, such as who it is for.")
    if (way === "paste" && !questions.length) return setError("Paste at least one question.")
    setError("")
    setPending(true)
    const done = await attempt(() => (way === "describe" ? onDescribe(words.trim()) : way === "paste" ? onPaste(name.trim() || "New form", questions) : onBlank(name.trim() || "New form")), "The form was not made. Try again.")
    /* It stays busy after it worked, until the form opens. */
    if (done.ok) return
    setPending(false)
    setError(done.message)
  }

  return (
    <main className="min-h-dvh bg-page px-4 py-5 sm:px-8">
      <a href={closeHref} aria-label="Close" onClick={(event) => followLink(event, closeHref, onNavigate)} className="ms-auto grid size-10 place-items-center rounded-[10px] text-ink-2 hover:bg-hover hover:text-ink focus-ring">
        <XIcon className="size-5" />
      </a>
      <div className="mx-auto grid max-w-[720px] gap-7 pt-2 pb-16 sm:pt-8">
        <h1 className="text-[30px] leading-tight font-medium tracking-[-0.02em] text-balance">What do you want to find out?</h1>
        <div role="radiogroup" aria-label="How to start" className="grid gap-2.5 sm:grid-cols-3">
          {WAYS.map((one) => (
            <label key={one.id} className="relative flex cursor-pointer gap-3 rounded-(--card-radius) border border-line p-4 hover:border-line-strong has-checked:border-brand has-checked:bg-(--tint) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus) sm:flex-col">
              <input
                type="radio"
                name="way"
                checked={way === one.id}
                onChange={() => {
                  setWay(one.id)
                  setError("")
                }}
                className="absolute inset-0 cursor-pointer appearance-none opacity-0"
              />
              <span aria-hidden className="text-(--tint-ink) [&_svg]:size-5">{one.icon}</span>
              <span className="grid gap-1 leading-snug">
                <span className="font-medium">{one.title}</span>
                <span className="text-[13.5px] text-ink-2">{one.text}</span>
              </span>
            </label>
          ))}
        </div>
        <form onSubmit={make} noValidate className="grid gap-5">
          {way !== "describe" && <ParleyField label="Name" placeholder="New form" maxLength={80} hint="Only you see it." value={name} onChange={(event) => setName(event.target.value)} />}
          {way === "describe" && (
            <ParleyTextArea
              label="In your own words"
              placeholder="I teach pottery, and I want to hear from people after a workshop"
              maxLength={600}
              value={words}
              onChange={(event) => {
                setWords(event.target.value)
                setError("")
              }}
              onKeyDown={(event) => event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && make(event)}
              inputClassName="min-h-28 text-[16px] md:text-[16px]"
            />
          )}
          {way === "paste" && (
            <div className="grid items-start gap-5 md:grid-cols-2">
              <ParleyTextArea
                label="Your questions"
                hint="Put a dash before a choice, and a star after a question that needs an answer."
                placeholder={"What is your name?*\nHow did you hear about us?\n- A friend\n- The market\nAnything else?"}
                value={text}
                onChange={(event) => {
                  setText(event.target.value)
                  setError("")
                }}
                inputClassName="min-h-56"
              />
              <section aria-label="What it becomes" className="grid gap-1.5">
                <h2 className="text-[13.5px] font-medium">{questions.length ? `${questions.length} ${questions.length === 1 ? "question" : "questions"}` : "What it becomes"}</h2>
                <ol className="grid max-h-80 gap-1 overflow-y-auto rounded-[12px] bg-fill p-2">
                  {questions.map((question) => (
                    <li key={question.id} className="flex items-start gap-2.5 rounded-lg p-1.5">
                      <ParleyKind kind={question.kind} />
                      <span className="min-w-0 pt-0.5 leading-snug">
                        <span className="wrap-anywhere">{question.title}</span>
                        <span className="block text-[13px] text-ink-2">
                          {kindInfo(question.kind).label}
                          {question.options && question.kind === "choice" && `, ${question.options.length}`}
                          {question.required && ", needs an answer"}
                        </span>
                      </span>
                    </li>
                  ))}
                  {!questions.length && <li className="p-2 text-ink-2">Each line shows here as a question. You can change the kind later.</li>}
                </ol>
              </section>
            </div>
          )}
          <FieldError>{error}</FieldError>
          <div className="flex flex-wrap items-center gap-3">
            <ParleyButton type="submit" size="lg" pending={pending}>
              {pending && way === "describe" ? "Writing the questions" : way === "blank" ? "Start" : way === "paste" ? "Make the form" : "Write a first version"}
            </ParleyButton>
            <a href={templatesHref} onClick={(event) => followLink(event, templatesHref, onNavigate)} className="flex h-11 items-center gap-2 rounded-[12px] px-4 font-medium text-ink-2 hover:bg-hover hover:text-ink focus-ring [&_svg]:size-4">
              <LayoutIcon />
              Look at the templates
            </a>
          </div>
        </form>
      </div>
    </main>
  )
}

export { ParleyStartScreen }

"use client"

import * as React from "react"

import { attempt } from "@/lib/block-utils"
import { writtenIn, type FormTopic } from "@/lib/form-answers"
import { nameIn, type FormAnswer, type FormContent } from "@/lib/form-model"
import { SparklesIcon } from "@/components/icons/sparkles"
import { ParleyButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { ParleyNotice } from "@/components/parley/ui/notice"
import { ParleySelect } from "@/components/parley/ui/select"
import { ParleyTag } from "@/components/parley/ui/tag"
import { Spinner } from "@/components/ui/spinner"

const MOODS = { good: { label: "Happy", tone: "ok" }, mixed: { label: "Mixed", tone: "neutral" }, bad: { label: "Unhappy", tone: "warn" } } as const
const QUOTES = 2
const people = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"}`

/** What many people wrote about, found in their own words. Each topic has a few of them, and opens the rest. */
function ParleyTopics({ content, answers, onFind, onPick, onOpen }: { content: FormContent; answers: FormAnswer[]; /** Finds the topics of one question. This is the place for your AI. */ onFind: (questionId: string) => Promise<FormTopic[] | { error: string }>; /** Shows only the answers of a topic. */ onPick: (topic: FormTopic) => void; onOpen: (id: string) => void }) {
  const questions = writtenIn(content)
  const [picked, setPicked] = React.useState("")
  const question = questions.find((one) => one.id === picked) ?? questions[0]
  const [found, setFound] = React.useState<Record<string, FormTopic[] | string | undefined>>({})
  const topics = question && found[question.id]
  const written = answers.filter((answer) => question && typeof answer.values[question.id] === "string")

  async function find(id: string) {
    setFound((now) => ({ ...now, [id]: "" }))
    const done = await attempt(() => onFind(id), "It did not work this time. Try again.")
    setFound((now) => ({ ...now, [id]: done.ok ? done.value : done.message }))
  }

  if (!question) return <ParleyEmpty title="Nobody can write here">Topics come from questions with a text. This form has none.</ParleyEmpty>
  const near = Array.isArray(topics) ? topics.map((topic) => ({ topic, about: new Set(topic.ids) })).map(({ topic, about }) => ({ topic, said: written.filter((answer) => about.has(answer.id)) })).filter((one) => one.said.length) : []
  return (
    <section aria-label="Topics" className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ParleySelect show label="Question" value={question.id} onValueChange={setPicked} options={questions.map((one) => ({ value: one.id, label: nameIn(one.title, content) || "A question with no words" }))} className="sm:max-w-[420px]" />
      {topics === undefined ? (
        <ParleyEmpty title={written.length ? `${people(written.length)} wrote something` : "Nobody wrote anything yet"} action={written.length > 0 && <ParleyButton onClick={() => void find(question.id)}><SparklesIcon />Find the topics</ParleyButton>}>
          {written.length ? "See what they talk about without reading every line." : "Topics show up once people write."}
        </ParleyEmpty>
      ) : topics === "" ? (
        <div role="status" className="flex items-center justify-center gap-3 rounded-(--card-radius) border border-line py-16 text-ink-2">
          <Spinner className="size-4" />
          Reading what {people(written.length)} wrote
        </div>
      ) : typeof topics === "string" ? (
        <ParleyNotice tone="danger" title={topics} action={<ParleyButton kind="outline" size="sm" onClick={() => void find(question.id)}>Try again</ParleyButton>} />
      ) : !near.length ? (
        <ParleyEmpty title="No topic stands out">Everyone wrote about something else.</ParleyEmpty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {near.map(({ topic, said }) => (
            <li key={topic.id} className="grid min-w-0 content-start gap-3 rounded-(--card-radius) border border-line bg-surface p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <h3 className="min-w-0 flex-1 truncate text-[15px] font-medium">{topic.name}</h3>
                <ParleyTag tone={MOODS[topic.mood].tone}>{MOODS[topic.mood].label}</ParleyTag>
              </div>
              <ul className="grid divide-y divide-line rounded-[12px] bg-fill px-3.5">
                {said.filter((answer, n) => said.findIndex((one) => one.values[question.id] === answer.values[question.id]) === n).slice(0, QUOTES).map((answer) => (
                  <li key={answer.id}>
                    <button type="button" onClick={() => onOpen(answer.id)} className="block w-full cursor-pointer rounded-[6px] py-2.5 text-start leading-snug wrap-anywhere underline-offset-4 hover:underline focus-ring">{String(answer.values[question.id])}</button>
                  </li>
                ))}
              </ul>
              <ParleyButton kind="quiet" size="sm" className="w-fit" aria-label={`Show the ${people(said.length)} who wrote about ${topic.name}`} onClick={() => onPick(topic)}>
                Show {people(said.length)}
              </ParleyButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export { ParleyTopics }

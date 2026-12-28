import type { FormTopic } from "@/lib/form-answers"
import type { FormAnswer } from "@/lib/form-model"

/* What the answers of the sample account are about, found by words. Ask your AI in its place. */
const ABOUT: [name: string, words: RegExp][] = [
  ["Glaze and drying", /glaz|drying/i],
  ["Working on the wheel", /wheel|centre|handle|clay|wedging|compress/i],
  ["The room", /room|cold|wall|table i can/i],
  ["The size of the group", /group/i],
  ["Coming late or bringing someone", /late|train|with me/i],
  ["Health and access", /allerg|wheelchair/i],
  ["How it felt", /slept|great|looking forward/i],
]
const GOOD = /great|good|slept|come back|looking forward|love/i
const BAD = /cold|late|allerg|slower|more time|nothing works/i

export function sampleTopics(answers: FormAnswer[], questionId: string): FormTopic[] {
  const written = answers.flatMap((answer) => (typeof answer.values[questionId] === "string" ? [{ id: answer.id, text: answer.values[questionId] }] : []))
  return ABOUT.flatMap(([name, words], n) => {
    const said = written.filter((one) => words.test(one.text))
    if (said.length < 2) return []
    const good = said.filter((one) => GOOD.test(one.text)).length
    const bad = said.filter((one) => BAD.test(one.text)).length
    return [{ id: `t${n}`, name, mood: good > bad * 2 ? ("good" as const) : bad > good * 2 ? ("bad" as const) : ("mixed" as const), ids: said.map((one) => one.id) }]
  }).sort((a, b) => b.ids.length - a.ids.length)
}

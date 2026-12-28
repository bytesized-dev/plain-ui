"use client"

import { isRight, sayRight, sayValue, type FormContent, type FormQuestion, type FormValue, type FormValues } from "@/lib/form-model"
import { put, type FormWords } from "@/lib/form-words"
import { cn } from "@/lib/utils"
import { CircleCheckIcon } from "@/components/icons/circle-check"
import { CircleXIcon } from "@/components/icons/circle-x"

/** Right or not, the right answer, and why. It takes the focus, so it is read out and Enter goes on. */
function ParleyQuizMark({ question, value, words, ref }: { question: FormQuestion; value: FormValue | undefined; words: FormWords; ref?: React.Ref<HTMLDivElement> }) {
  const right = isRight(question, value)
  const Icon = right ? CircleCheckIcon : CircleXIcon
  return (
    <div ref={ref} tabIndex={-1} data-mark role="group" aria-label={right ? words.right : words.wrong} className="mt-5 flex max-w-xl items-start gap-3 rounded-(--corner) bg-(--tint) p-4 text-start outline-none animate-in fade-in-0 motion-reduce:animate-none">
      <Icon aria-hidden play="none" className={cn("mt-0.5 size-6 shrink-0", right ? "text-brand" : "text-(--danger-ink)")} />
      <div className="grid gap-1 leading-snug">
        <p className="text-[17px] font-semibold">{right ? words.right : words.wrong}</p>
        {!right && <p>{put(words.rightOne, { n: sayRight(question, words.yes, words.no) })}</p>}
        {question.explain && <p className="text-pretty text-ink-2">{question.explain}</p>}
      </div>
    </div>
  )
}

/** Every question of a quiz at the end, with what they said and what is right. */
function ParleyReview({ content, ids, values, say, words }: { content: FormContent; /** The questions they met. */ ids: string[]; values: FormValues; /** Puts the answers into a title. */ say: (text: string, before?: string) => string; words: FormWords }) {
  const asked = content.questions.filter((one) => ids.includes(one.id) && isRight(one, "") !== undefined)
  const right = asked.filter((one) => isRight(one, values[one.id])).length
  if (!asked.length) return null
  return (
    <section aria-label={words.yourAnswers} className="mt-10 grid gap-4 text-start">
      <h3 className="text-[20px] font-medium">{put(words.score, { n: right, max: asked.length })}</h3>
      <ol className="grid gap-px overflow-hidden rounded-(--corner) border border-line-field bg-(--line)">
        {asked.map((one) => {
          const good = isRight(one, values[one.id])
          const Icon = good ? CircleCheckIcon : CircleXIcon
          return (
            <li key={one.id} className="flex items-start gap-3 bg-page p-4 leading-snug">
              <Icon aria-hidden play="none" className={cn("mt-0.5 size-5 shrink-0", good ? "text-brand" : "text-(--danger-ink)")} />
              <div className="grid min-w-0 gap-0.5 wrap-anywhere">
                <p className="font-medium">{say(one.title, one.id)}</p>
                <p className="text-ink-2">
                  <span className="sr-only">{good ? words.right : words.wrong}. </span>
                  {put(words.youSaid, { n: sayValue(one, values[one.id], words.yes, words.no) || "-" })}
                </p>
                {!good && <p>{put(words.rightOne, { n: sayRight(one, words.yes, words.no) })}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export { ParleyQuizMark, ParleyReview }

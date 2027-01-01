import type { FormAnswer, FormContent } from "@/lib/form-model"
import { SAMPLE_ACCOUNT, sampleAnswers, sampleData } from "@/components/parley/app/sample-data"

/* What the windows of the website show: the made-up pottery studio of the app. Made once, when the first window comes. */
let made: ReturnType<typeof make> | undefined
function make() {
  const answers = sampleAnswers()
  return { answers, ...sampleData(SAMPLE_ACCOUNT, answers) }
}
export const studio = () => (made ??= make())
export const formOf = (id: string) => studio().forms.find((one) => one.id === id)!
/** A form without the page before its first question, so a window starts with something to answer. */
export const contentOf = (id: string): FormContent => ({ ...structuredClone(formOf(id).live ?? formOf(id).draft), welcome: null, translations: undefined })
export const answersTo = (id: string): FormAnswer[] => studio().answers.filter((one) => one.formId === id && one.finishedAt && !one.spam)

const makeAnswer = (formId: string, content: FormContent, answer: Pick<FormAnswer, "values" | "score" | "variables" | "tags"> & { endingId: string }): FormAnswer => {
  const now = new Date()
  return { id: `you-${now.getTime()}`, formId, startedAt: new Date(now.getTime() - 41_000).toISOString(), finishedAt: now.toISOString(), hidden: {}, device: window.matchMedia("(pointer: coarse)").matches ? "phone" : "computer", ...answer }
}
export { makeAnswer }

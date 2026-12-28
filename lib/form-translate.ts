import type { FormContent, FormQuestion, FormTranslation } from "@/lib/form-model"

/*
 * A form in more than one language. The answers point at ids, not at words, so an
 * answer in any language lands in the same sums, rules and reports.
 */

/** In a quiz, words that someone types count in every language. */
const typed = ({ kind, right }: FormQuestion) => !!right?.length && kind === "text"
/** The question with the right words of these translations beside its own. */
const accept = (question: FormQuestion, translations: FormTranslation[]): FormQuestion =>
  typed(question) ? { ...question, right: [...new Set([...translations.flatMap((one) => question.right!.map((right) => one[`${question.id}.right.${right}`]?.text.trim() ?? "")), ...question.right!])].filter(Boolean) } : question
/** For the numbers over all answers: what is right in one language is right in all of them. */
export const inEvery = (content: FormContent): FormContent => (content.translations ? { ...content, questions: content.questions.map((one) => accept(one, Object.values(content.translations!))) } : content)

/** One text of a form. `about` is "welcome", or the id of the question or the ending it stands in. */
export type FormText = { key: string; about: string; place: string; text: string; long?: boolean }

/** Every text that people read, in the order they read it. A text that is empty has nothing to translate. */
export function textsIn({ welcome, questions, endings, quiz }: FormContent): FormText[] {
  const texts: FormText[] = []
  const add = (about: string, part: string, place: string, text = "", long = false) => text.trim() && texts.push({ key: `${about}.${part}`, about, place, text, ...(long && { long }) })
  if (welcome) {
    add("welcome", "title", "Title", welcome.title)
    add("welcome", "text", "Text", welcome.text, true)
    add("welcome", "button", "Button", welcome.button)
  }
  for (const one of questions) {
    add(one.id, "title", "Question", one.title)
    add(one.id, "text", "Text", one.text, true)
    add(one.id, "label", "Beside the box", one.label)
    add(one.id, "placeholder", "Example", one.placeholder)
    one.options?.forEach((option, n) => add(one.id, `option.${option.id}`, `Choice ${n + 1}`, option.label))
    one.rows?.forEach((row, n) => add(one.id, `row.${row.id}`, `Line ${n + 1}`, row.label))
    add(one.id, "low", "Lowest step", one.low)
    add(one.id, "high", "Highest step", one.high)
    add(one.id, "button", "Button", one.button)
    if (quiz?.by === "right" && typed(one)) for (const right of one.right!) add(one.id, `right.${right}`, "Counts as right", right)
    add(one.id, "explain", "Why it is right", one.explain, true)
  }
  for (const one of endings) {
    add(one.id, "title", "Title", one.title)
    add(one.id, "text", "Text", one.text, true)
    add(one.id, "label", "Button", one.button?.label)
  }
  return texts
}

/** How a text is doing: there, not there, or older than what it was made from. */
export type FormTextState = "done" | "missing" | "old"
export const textState = ({ key, text }: Pick<FormText, "key" | "text">, translation: FormTranslation = {}): FormTextState => (!translation[key]?.text.trim() ? "missing" : translation[key].from === text ? "done" : "old")

/** How much of a form is there in a language, from 0 to 1. A text that is old does not count. */
export function shareDone(content: FormContent, language: string) {
  const texts = textsIn(content)
  return texts.length ? texts.filter((one) => textState(one, content.translations?.[language]) === "done").length / texts.length : 1
}

/** The languages people can pick: the one it was written in, and each that has a text. */
export const languagesOf = ({ language, translations = {} }: Pick<FormContent, "language" | "translations">) => [language, ...Object.keys(translations).filter((one) => one !== language && Object.values(translations[one]).some(({ text }) => text.trim()))]

/** The form in a language. What is not translated stays as it was written. */
export function inLanguage(content: FormContent, language?: string): FormContent {
  if (!language || language === content.language || !languagesOf(content).includes(language)) return content
  const translation = content.translations![language]
  const say = <T extends string | undefined>(about: string, part: string, text: T): T => (text?.trim() && translation[`${about}.${part}`]?.text.trim() ? (translation[`${about}.${part}`].text as T) : text)
  return {
    ...content,
    language,
    origin: { ...content, questions: content.questions.map((one) => accept(one, [translation])) },
    /* The owner's words for the buttons are in the first language. */
    words: undefined,
    welcome: content.welcome && { title: say("welcome", "title", content.welcome.title), text: say("welcome", "text", content.welcome.text), button: say("welcome", "button", content.welcome.button) },
    questions: content.questions.map((one) => ({
      ...accept(one, [translation]),
      title: say(one.id, "title", one.title),
      text: say(one.id, "text", one.text),
      label: say(one.id, "label", one.label),
      placeholder: say(one.id, "placeholder", one.placeholder),
      low: say(one.id, "low", one.low),
      high: say(one.id, "high", one.high),
      button: say(one.id, "button", one.button),
      explain: say(one.id, "explain", one.explain),
      ...(one.options && { options: one.options.map((option) => ({ ...option, label: say(one.id, `option.${option.id}`, option.label) })) }),
      ...(one.rows && { rows: one.rows.map((row) => ({ ...row, label: say(one.id, `row.${row.id}`, row.label) })) }),
    })),
    endings: content.endings.map((one) => ({ ...one, title: say(one.id, "title", one.title), text: say(one.id, "text", one.text), ...(one.button && { button: { ...one.button, label: say(one.id, "label", one.button.label) } }) })),
  }
}

/** The language to start with: the one in the link, or the first one the browser asks for that the form has. */
export function pickLanguage(languages: string[], asked: (string | null | undefined)[]) {
  for (const one of asked) {
    const short = one?.toLowerCase().split("-")[0]
    if (short && languages.includes(short)) return short
  }
  return languages[0]
}

/** What stands for an answer, such as {{who}}, and got lost on the way. */
export const lostNames = (from: string, text: string) => [...new Set(from.match(/\{\{[^{}]+\}\}/g))].filter((name) => !text.includes(name))

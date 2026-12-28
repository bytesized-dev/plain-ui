import { nameIn, type FormContent } from "@/lib/form-model"

/* What a team does with a form before it goes out: talk about its parts, and look at what changed. */

type Said = { id: string; by: { id: string; name: string }; at: string; text: string }
/** A note on one part of a form. `about` is "welcome", or the id of a question or an ending. */
export type FormComment = Said & { formId: string; about: string; replies: Said[]; done?: boolean }

/** Each time a form went out. The newest one is what people see. */
export type FormVersion = { id: string; formId: string; at: string; by: string; content: FormContent; /** A few words about it. */ note?: string }

/** The open notes of each part. */
export function countOpen(comments: FormComment[]) {
  const counts: Record<string, number> = {}
  for (const one of comments) if (!one.done) counts[one.about] = (counts[one.about] ?? 0) + 1
  return counts
}

export type FormChange = { kind: "new" | "gone" | "changed" | "moved"; about: string; text: string; from?: string; to?: string }
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** What is different in `after`, in words. */
export function changesIn(before: FormContent, after: FormContent): FormChange[] {
  const changes: FormChange[] = []
  const add = (kind: FormChange["kind"], about: string, text: string, from?: string, to?: string) => changes.push({ kind, about, text, ...(from !== undefined && { from, to }) })
  if (!before.welcome !== !after.welcome) add(after.welcome ? "new" : "gone", "welcome", "Welcome", undefined)
  else if (before.welcome && after.welcome) {
    if (before.welcome.title !== after.welcome.title) add("changed", "welcome", "Welcome", nameIn(before.welcome.title, before), nameIn(after.welcome.title, after))
    if (!same({ ...before.welcome, title: "" }, { ...after.welcome, title: "" })) add("changed", "welcome", "The text or the button of the welcome")
  }

  const lists = [["Question", before.questions, after.questions], ["Ending", before.endings, after.endings]] as const
  for (const [word, was, is] of lists) {
    const said = (one: { title: string }, content: FormContent) => `${word} “${nameIn(one.title, content) || "no words yet"}”`
    for (const one of is) {
      const old = was.find(({ id }) => id === one.id)
      if (!old) add("new", one.id, said(one, after))
      else {
        if (old.title !== one.title) add("changed", one.id, word, nameIn(old.title, before), nameIn(one.title, after))
        /* What is in it: its choices, its text, its settings. */
        if (!same({ ...old, title: "" }, { ...one, title: "" })) add("changed", one.id, `What is in ${said(one, after).replace(word, word.toLowerCase())}`)
      }
    }
    for (const one of was) if (!is.some(({ id }) => id === one.id)) add("gone", one.id, said(one, before))
    /* Only the ones in both say if the order changed. */
    const order = (list: readonly { id: string }[], other: readonly { id: string }[]) => list.map(({ id }) => id).filter((id) => other.some((one) => one.id === id))
    if (!same(order(was, is), order(is, was))) add("moved", "", `${word}s in another order`)
  }
  if (!same(before.theme, after.theme)) add("changed", "", before.theme.name === after.theme.name ? "The look" : `The look, now ${after.theme.name}`)
  if (before.language !== after.language || !same(before.words, after.words)) add("changed", "", "The language or the words of the buttons")
  if (!same(before.translations, after.translations)) add("changed", "", "Translations")
  if (!same([before.variables, before.hidden, before.quiz], [after.variables, after.hidden, after.quiz])) add("changed", "", "Points, variables or values from the link")
  if (before.progress !== after.progress || before.numbers !== after.numbers) add("changed", "", "The bar or the numbers of the questions")
  return changes
}

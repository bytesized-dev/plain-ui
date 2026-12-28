import { localDay, newId } from "@/lib/block-utils"
import { stateOf, type FormAnswer, type FormCard, type FormRecord } from "@/lib/form-model"

/* A page of your own around a form: what it is about first, and then the form. It wears the look of the form. */

type Item = { id: string; title: string; text?: string }
export type FormLandingSection = { id: string } & (
  /** What people read first. The button goes to the form. */
  | { kind: "top"; title: string; text?: string; button?: string; /** A drawing, or the address of a picture. */ picture?: string; /** What the picture shows, for someone who can't see it. */ alt?: string }
  | { kind: "points"; title?: string; items: Item[] }
  | { kind: "words"; title?: string; text: string }
  | { kind: "picture"; picture: string; alt?: string; /** Under it. */ text?: string }
  | { kind: "quote"; text: string; by?: string }
  | { kind: "questions"; title?: string; items: Item[] }
  | { kind: "form"; title?: string; text?: string }
)
export type FormLandingKind = FormLandingSection["kind"]
export type FormLandingContent = { sections: FormLandingSection[]; /** The small line at the end. */ foot?: string }
export type FormLandingLive = FormLandingContent & { formId: string }
/** One day, as yyyy-mm-dd. */
export type FormLandingDay = { date: string; views: number; answers: number }

export type FormLanding = {
  id: string
  name: string
  slug: string
  formId: string
  draft: FormLandingContent
  /** What people see, and the form they see it with. Without it the page is not public. */
  live?: FormLandingLive
  /** What a chat, a post or a search shows for the link. */
  card?: FormCard
  createdAt: string
  updatedAt: string
  /** Counted by the server. */
  days: FormLandingDay[]
}

export const newLandingItem = (title = ""): Item => ({ id: newId("item"), title, text: "" })

export function newLandingSection(kind: FormLandingKind): FormLandingSection {
  const id = newId("part")
  if (kind === "top") return { id, kind, title: "", text: "", button: "Start" }
  if (kind === "points" || kind === "questions") return { id, kind, items: [newLandingItem()] }
  if (kind === "picture") return { id, kind, picture: "art:hills", alt: "" }
  if (kind === "form") return { id, kind }
  return { id, kind, text: "" }
}

/** The same page with ids of its own, for a copy or a ready-made one. */
export const copyLanding = (content: FormLandingContent): FormLandingContent => ({
  ...content,
  sections: content.sections.map((one) => ({ ...one, id: newId("part"), ...("items" in one && { items: one.items.map((item) => ({ ...item, id: newId("item") })) }) }) as FormLandingSection),
})

/** The words that stand for a section in a list. */
export function sayLanding(section: FormLandingSection) {
  const own = ("title" in section && section.title) || ("text" in section && section.text) || ("items" in section && section.items.find((one) => one.title)?.title)
  return own || { top: "No title yet", points: "Nothing in it yet", words: "Nothing in it yet", picture: "A picture", quote: "Nothing in it yet", questions: "Nothing in it yet", form: "The form" }[section.kind]
}

/** What has to be put right before people see the page. `about` is the id of a section, or "form" for the form itself. */
export function landingIssues(content: FormLandingContent, form?: Pick<FormRecord, "live">) {
  const issues: { about: string; text: string }[] = []
  if (!form) issues.push({ about: "form", text: "Its form is gone. Pick another one." })
  else if (!form.live) issues.push({ about: "form", text: "Its form is not published yet." })
  const forms = content.sections.filter((one) => one.kind === "form")
  if (forms.length === 0) issues.push({ about: "form", text: "The form is not on the page. Add it." })
  for (const one of content.sections) {
    if (one.kind === "top" && !one.title.trim()) issues.push({ about: one.id, text: "Write a title." })
    if ((one.kind === "words" || one.kind === "quote") && !one.text.trim()) issues.push({ about: one.id, text: "Write a text, or take this part out." })
    if ((one.kind === "points" || one.kind === "questions") && (!one.items.length || one.items.some((item) => !item.title.trim()))) issues.push({ about: one.id, text: one.kind === "points" ? "Each point needs a title." : "Each one needs a question." })
    if (one.kind === "picture" && !one.alt?.trim()) issues.push({ about: one.id, text: "Say what the picture shows." })
  }
  return issues
}

/** People see something older than the draft. */
export const landingChanged = (page: Pick<FormLanding, "draft" | "live" | "formId">) => !!page.live && JSON.stringify(page.live) !== JSON.stringify(landingLive(page))

/** What goes out when the page is published now. */
export const landingLive = ({ draft: { sections, foot }, formId }: Pick<FormLanding, "draft" | "formId">): FormLandingLive => ({ sections, ...(foot && { foot }), formId })
/** What the tab of the browser says. The name of the page is only for the team. */
export const landingTitle = ({ live, draft, card }: Pick<FormLanding, "live" | "draft" | "card">, form: string) => card?.title?.trim() || (live ?? draft).sections.find((one) => one.kind === "top")?.title.trim() || form

/** "waits" is public, but the form that people see it with takes no answers now. */
export function landingState({ live }: Pick<FormLanding, "live">, form: FormRecord | undefined, today: string): "draft" | "live" | "waits" {
  return !live ? "draft" : form && stateOf(form, today) === "live" ? "live" : "waits"
}

/** The numbers of the last days, with a zero for a day without any, and the days before them to hold them against. A page that is newer than those has no `before`. */
export function landingNumbers(days: FormLandingDay[], length: number, today: string) {
  const at = (back: number) => {
    const date = new Date(`${today}T12:00:00Z`)
    date.setUTCDate(date.getUTCDate() - back)
    return date.toISOString().slice(0, 10)
  }
  const span = (from: number) => Array.from({ length }, (_, n) => at(from + length - 1 - n)).map((date) => days.find((one) => one.date === date) ?? { date, views: 0, answers: 0 })
  const sum = (list: FormLandingDay[]) => list.reduce((all, one) => ({ views: all.views + one.views, answers: all.answers + one.answers }), { views: 0, answers: 0 })
  const shown = span(0)
  const isOld = days.some((one) => one.date <= at(length * 2 - 1))
  return { days: shown, now: sum(shown), before: isOld ? sum(span(length)) : undefined }
}

/** Counts answers that are gone, or back, on the page and the day they came. */
export const countLandings = (pages: FormLanding[] | undefined, answers: Pick<FormAnswer, "source" | "finishedAt">[], by: 1 | -1) =>
  pages?.map((page) => {
    const mine = answers.filter((one) => one.source === page.id && one.finishedAt).map((one) => localDay(new Date(one.finishedAt!)))
    return mine.length ? { ...page, days: page.days.map((day) => ({ ...day, answers: Math.max(0, day.answers + by * mine.filter((date) => date === day.date).length) })) } : page
  })

/** Counts one more on this day. The oldest go, because nobody looks back more than 90 days. */
export function countLanding(days: FormLandingDay[], what: "views" | "answers", today: string): FormLandingDay[] {
  const now = days.find((one) => one.date === today) ?? { date: today, views: 0, answers: 0 }
  return [...days.filter((one) => one.date !== today), { ...now, [what]: now[what] + 1 }].slice(-90)
}

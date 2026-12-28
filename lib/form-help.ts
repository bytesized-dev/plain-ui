import { localDay } from "@/lib/block-utils"

/* Help for the people who use your app, and what changed in it. The texts are yours. */

export type FormArticle = {
  id: string
  /** Articles with the same topic stand together. */
  topic: string
  /** What someone would ask, such as "Invite your team". */
  title: string
  /** One sentence that answers it. */
  short: string
  /** What to do, one after the other. */
  steps: string[]
  /** Something that is good to know. */
  tip?: string
  /** The page where it happens. */
  go?: { label: string; href: string }
  /** More words that people search with. */
  words?: string
  /** The ids of articles that come next. */
  next?: string[]
}

/** One thing that changed, on a day as yyyy-mm-dd. */
export type FormNews = { id: string; date: string; title: string; text: string; kind: "new" | "better"; /** A drawing, or the address of a picture. */ picture?: string; go?: { label: string; href: string } }

/** The articles with all of these words, the ones that have them in the title first. */
export function findArticles(articles: FormArticle[], text: string) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  const hits = (one: FormArticle) => words.filter((word) => one.title.toLowerCase().includes(word)).length
  return articles.filter((one) => words.every((word) => `${one.title} ${one.short} ${one.topic} ${one.words ?? ""} ${one.steps.join(" ")} ${one.tip ?? ""}`.toLowerCase().includes(word))).sort((a, b) => hits(b) - hits(a))
}

/** What someone has not seen yet. `seen` is the day they looked last. */
export const newsSince = (news: FormNews[], seen: string | undefined) => news.filter((one) => !seen || one.date > seen)

/** The months of the news, each with its own, the last one first. News of a day that has not come is left out. */
export function newsByMonth(news: FormNews[], today = localDay()) {
  const months = new Map<string, FormNews[]>()
  for (const one of news.filter((one) => one.date <= today).sort((a, b) => b.date.localeCompare(a.date))) months.set(one.date.slice(0, 7), [...(months.get(one.date.slice(0, 7)) ?? []), one])
  return [...months].map(([month, items]) => ({ month, items }))
}

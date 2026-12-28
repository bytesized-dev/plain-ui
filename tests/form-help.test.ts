import { describe, expect, it } from "vitest"

import { findArticles, newsByMonth, newsSince } from "@/lib/form-help"
import { ARTICLES } from "@/components/parley/app/help-text"
import { NEWS_DAY } from "@/components/parley/app/news-day"
import { NEWS } from "@/components/parley/app/news-text"

describe("help and news", () => {
  it("finds an article by any of its words, with the title first", () => {
    expect(findArticles(ARTICLES, "phone lost").map((one) => one.id)).toEqual(["two-step"])
    expect(findArticles(ARTICLES, "PAGE form")[0].id).toBe("landing")
    expect(findArticles(ARTICLES, "zebra")).toEqual([])
  })

  it("leads on only to articles that are there", () => {
    const ids = ARTICLES.map((one) => one.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ARTICLES.flatMap((one) => one.next ?? []).filter((id) => !ids.includes(id))).toEqual([])
  })

  it("puts news by month, and keeps what is still to come to itself", () => {
    expect(newsByMonth(NEWS, "2026-12-05").map(({ month, items }) => [month, items.length])).toEqual([["2026-12", 1], ["2026-11", 2], ["2026-10", 2]])
    expect(newsSince(NEWS, "2026-12-05").map((one) => one.id)).toEqual(["pages", "spaces"])
    /* The mark in the menu goes by this day. */
    expect(NEWS.map((one) => one.date).sort().at(-1)).toBe(NEWS_DAY)
  })
})

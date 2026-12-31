import { describe, expect, it } from "vitest"

import { countLanding, landingIssues, landingNumbers, type FormLandingContent, type FormLandingDay } from "@/lib/form-landing"
import type { FormContent } from "@/lib/form-model"

const day = (date: string, views: number, answers = 0): FormLandingDay => ({ date, views, answers })
const live = {} as FormContent

describe("a page around a form", () => {
  it("says what is missing before people see it", () => {
    const content: FormLandingContent = { sections: [{ id: "a", kind: "top", title: " " }, { id: "b", kind: "picture", picture: "/hills.webp" }, { id: "c", kind: "points", items: [{ id: "i", title: "" }] }] }
    expect(landingIssues(content, { live }).map((one) => one.about)).toEqual(["form", "a", "b", "c"])
    const whole: FormLandingContent = { sections: [{ id: "a", kind: "top", title: "Hello" }, { id: "f", kind: "form" }] }
    expect(landingIssues(whole, { live })).toEqual([])
    expect(landingIssues(whole, {})).toMatchObject([{ about: "form", text: "Its form is not published yet." }])
    expect(landingIssues(whole)).toMatchObject([{ about: "form", text: "Its form is gone. Pick another one." }])
  })

  it("fills the days without a visit, and holds them against the days before", () => {
    const { days, now, before } = landingNumbers([day("2026-02-18", 4), day("2026-02-27", 2, 1), day("2026-03-01", 3, 2)], 7, "2026-03-03")
    expect(days.map((one) => one.date)).toEqual(["2026-02-25", "2026-02-26", "2026-02-27", "2026-02-28", "2026-03-01", "2026-03-02", "2026-03-03"])
    expect(now).toEqual({ views: 5, answers: 3 })
    /* The page is newer than those days. */
    expect(before).toEqual({ views: 4, answers: 0 })
    expect(landingNumbers([day("2026-02-27", 2)], 7, "2026-03-03").before).toBeUndefined()
  })

  it("counts one more on a day, and lets go of what is older than 90", () => {
    const old = Array.from({ length: 90 }, (_, n) => day(`old-${n}`, 1))
    const days = countLanding(old, "answers", "2026-03-03")
    expect(days).toHaveLength(90)
    expect(days.at(-1)).toEqual(day("2026-03-03", 0, 1))
    expect(countLanding(days, "views", "2026-03-03").at(-1)).toEqual(day("2026-03-03", 1, 1))
  })
})

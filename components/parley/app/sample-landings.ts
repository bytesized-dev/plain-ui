import { copyLanding, landingLive, type FormLanding, type FormLandingContent } from "@/lib/form-landing"
import { LANDING_IDEAS } from "@/components/parley/app/landing-ideas"

/* Two public pages and a draft for the made-up pottery studio. */
const DAY = 86_400_000
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString()
const idea = (id: string) => copyLanding(LANDING_IDEAS.find((one) => one.id === id)!.content)

/** Numbers that look like chance but are the same each time. */
function daysOf(length: number, most: number, part: number) {
  let now = 71 + most
  const next = () => (now = (now * 48271) % 2147483647) / 2147483647
  return Array.from({ length }, (_, n) => {
    const views = Math.round(most * (0.35 + 0.65 * next()) * (0.55 + (0.45 * n) / length))
    return { date: ago(length - 1 - n).slice(0, 10), views, answers: Math.round(views * part * (0.7 + 0.6 * next())) }
  })
}

const spring = (): FormLandingContent => {
  const content = idea("event")
  return {
    foot: "Fernhill Studio, 12 Kiln Lane, Portland",
    sections: content.sections.map((one) => (one.kind === "top" ? { ...one, title: "Learn to throw a bowl this spring", text: "Six evenings at the wheel, from the first lump of clay to a glazed bowl.", picture: "/samples/parley/bowl.webp", alt: "A round bowl on a table" } : one)),
  }
}

export const sampleLandings = (): FormLanding[] => {
  const [first, second] = [spring(), idea("opinion")]
  return [
    { id: "page-spring", name: "Spring classes", slug: "spring", formId: "spring", draft: first, live: landingLive({ draft: first, formId: "spring" }), createdAt: ago(34), updatedAt: ago(3), days: daysOf(34, 5, 0.32) },
    { id: "page-workshop", name: "After a workshop", slug: "how-was-it", formId: "workshop", draft: { ...second, foot: "Fernhill Studio" }, live: landingLive({ draft: second, formId: "workshop" }), createdAt: ago(21), updatedAt: ago(1), days: daysOf(21, 7, 0.4) },
    { id: "page-lesson", name: "Lessons for one", slug: "lessons-for-one", formId: "lesson", draft: idea("ask"), createdAt: ago(2), updatedAt: ago(2), days: [] },
  ]
}

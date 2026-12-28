import { localDay } from "@/lib/block-utils"
import { around, glimpseOf, type FormFound } from "@/lib/form-home"
import { isSilent, nameIn, sayValue, stateOf, fits } from "@/lib/form-model"
import { AppWindowIcon } from "@/components/icons/app-window"
import { BookOpenIcon } from "@/components/icons/book-open"
import { FileTextIcon } from "@/components/icons/file-text"
import { FolderIcon } from "@/components/icons/folder"
import { CircleHelpIcon } from "@/components/icons/circle-help"
import { LayoutIcon } from "@/components/icons/layout"
import { MessageIcon } from "@/components/icons/message"
import { SettingsIcon } from "@/components/icons/settings"
import { SwatchBookIcon } from "@/components/icons/swatch-book"
import { UsersIcon } from "@/components/icons/users"
import type { ParleyApi, ParleyData } from "@/components/parley/app/api"
import { ARTICLES } from "@/components/parley/app/help-text"
import { paths } from "@/components/parley/app/paths"
import { SECTIONS } from "@/components/parley/app/sections"
import { TEMPLATES } from "@/components/parley/app/templates"

/* What the search looks in: what this page has already, and what only the server has. */

export const FOUND_ICONS = { Forms: <FileTextIcon />, Pages: <SettingsIcon />, Help: <BookOpenIcon />, "Your pages": <AppWindowIcon />, Questions: <CircleHelpIcon />, Templates: <LayoutIcon />, Spaces: <FolderIcon />, "Brand kits": <SwatchBookIcon />, People: <UsersIcon />, Answers: <MessageIcon /> }

const PAGES = [
  ["Overview", paths.overview, "home numbers dashboard"],
  ["Answers", paths.latest, "responses results inbox"],
  ["Contacts", paths.contacts, "people addresses"],
  ["Bring in contacts", paths.contactImport, "import file csv"],
  ["Automations", paths.automations, "emails workflow"],
  ["Brand kits", paths.kits, "logo colours look"],
  ["Pages", paths.landings, "landing website"],
  ["New page", paths.landingStart(), "landing website make"],
  ["Connections", paths.connections, "apps webhook integration"],
  ["New form", paths.start, "make create start"],
  ["Plans", paths.plans, "price upgrade"],
  ["What is new", paths.news, "news changes updates"],
  ["Bin", paths.bin, "deleted trash restore"],
]

const formHref = (one: ParleyData["forms"][number]) => paths.form(one.id, one.answers ? "answers" : "build")
const STATES = { live: "Open", draft: "Draft", soon: "Opens later", closed: "Closed" }

/** Forms, questions, templates, pages, spaces and kits. */
export function itemsOf(data: ParleyData): FormFound[] {
  const today = localDay()
  const spaces = new Map(data.spaces.map((one) => [one.id, one.name]))
  return [
    ...data.forms.map((one) => ({ id: `form-${one.id}`, group: "Forms", title: one.name, detail: `${spaces.get(one.spaceId) ?? ""}, ${STATES[stateOf(one, today)].toLowerCase()}`, href: formHref(one) })),
    ...data.forms.flatMap((form) => form.draft.questions.filter((one) => !isSilent(one.kind) && one.title).map((one) => ({ id: `question-${form.id}-${one.id}`, group: "Questions", title: nameIn(one.title, form.draft), detail: form.name, href: paths.question(form.id, one.id) }))),
    ...PAGES.map(([title, href, words]) => ({ id: `page-${href}`, group: "Pages", title, href, words })),
    ...SECTIONS.map((one) => ({ id: `page-${one.id}`, group: "Pages", title: one.label, detail: one.hint, href: one.href, words: "settings" })),
    ...TEMPLATES.map((one) => ({ id: `template-${one.id}`, group: "Templates", title: one.name, detail: one.about, href: paths.template(one.id), words: one.words })),
    ...ARTICLES.map((one) => ({ id: `help-${one.id}`, group: "Help", title: one.title, detail: one.short, href: paths.article(one.id), words: one.words })),
    ...data.spaces.map((one) => ({ id: `space-${one.id}`, group: "Spaces", title: one.name, href: paths.space(one.id) })),
    ...(data.landings ?? []).map((one) => ({ id: `landing-${one.id}`, group: "Your pages", title: one.name, href: paths.landing(one.id) })),
    ...(data.kits ?? []).map((one) => ({ id: `kit-${one.id}`, group: "Brand kits", title: one.name, href: paths.kit(one.id) })),
  ]
}

/** The forms that were changed last, for before anyone types. */
export const lastForms = (data: ParleyData): FormFound[] => data.forms.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5).map((one) => ({ id: `form-${one.id}`, group: "Your last forms", title: one.name, href: formHref(one) }))

/** People and answers. Only the server can look in all of them. */
export async function askServer(api: ParleyApi, data: ParleyData, text: string): Promise<FormFound[]> {
  const { people, answers } = await api.find(text)
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  return [
    ...people.map((one) => ({ id: `person-${one.id}`, group: "People", title: one.name || one.email, detail: one.name ? one.email : undefined, href: paths.person(one.id) })),
    ...answers.flatMap((one): FormFound[] => {
      const form = data.forms.find((all) => all.id === one.formId)
      if (!form) return []
      const content = form.live ?? form.draft
      const said = content.questions.map((question) => (fits(question, one.values[question.id]) ? sayValue(question, one.values[question.id]) : "")).filter(Boolean)
      /* The one with the most of the words is the one they meant. */
      const best = said.map((line) => ({ line, hits: words.filter((word) => line.toLowerCase().includes(word)).length })).sort((a, b) => b.hits - a.hits)[0]
      return [{ id: `answer-${one.id}`, group: "Answers", title: around(best?.line ?? "", text), detail: `${glimpseOf(content, one).who || "Someone"}, ${form.name}`, href: paths.answer(form.id, one.id) }]
    }),
  ]
}

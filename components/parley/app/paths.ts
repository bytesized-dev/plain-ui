import { nextPathIn } from "@/lib/product-tools"

export const BASE: string = "/parley"

/*
 * BASE is where the product lives. Use "" to give it the whole site, and move
 * the files in app/parley up into app with it.
 */

export type EditorTab = "build" | "logic" | "look" | "messages" | "share" | "connect" | "answers" | "translate" | "versions" | "check"

const form = (id: string) => `${BASE}/f/${encodeURIComponent(id)}`

export const paths = {
  home: BASE || "/",
  space: (id: string) => `${BASE || "/"}?space=${encodeURIComponent(id)}`,
  /** Who sees a space. */
  spacePeople: (id: string) => `${BASE}/spaces/${encodeURIComponent(id)}`,
  overview: `${BASE}/overview`,
  /** The answers to all forms. */
  latest: `${BASE}/answers`,
  search: (text = "") => `${BASE}/search${text && `?q=${encodeURIComponent(text)}`}`,
  bin: `${BASE}/bin`,
  signIn: `${BASE}/sign-in`,
  welcome: `${BASE}/welcome`,
  start: `${BASE}/new`,
  templates: `${BASE}/templates`,
  template: (id: string) => `${BASE}/templates?open=${encodeURIComponent(id)}`,
  contacts: `${BASE}/contacts`,
  contactGroup: (id: string) => `${BASE}/contacts?group=${encodeURIComponent(id)}`,
  person: (id: string) => `${BASE}/contacts/p/${encodeURIComponent(id)}`,
  contactImport: `${BASE}/contacts/import`,
  contactFields: `${BASE}/contacts/fields`,
  automations: `${BASE}/automations`,
  automationIdeas: `${BASE}/automations/new`,
  /** Its steps, the people in it ("people") or its numbers ("numbers"). */
  automation: (id: string, view = "steps") => `${BASE}/automations/a/${encodeURIComponent(id)}${view === "steps" ? "" : `?view=${view}`}`,
  kits: `${BASE}/brand`,
  kitStart: `${BASE}/brand/new`,
  /** Its look, or the forms that use it ("forms"). */
  kit: (id: string, view = "look") => `${BASE}/brand/k/${encodeURIComponent(id)}${view === "look" ? "" : `?view=${view}`}`,
  landings: `${BASE}/pages`,
  /** Picks a start for a page, around this form. */
  landingStart: (form = "") => `${BASE}/pages/new${form && `?form=${encodeURIComponent(form)}`}`,
  /** Its parts, its link ("link") or its numbers ("numbers"). */
  landing: (id: string, view = "page") => `${BASE}/pages/p/${encodeURIComponent(id)}${view === "page" ? "" : `?view=${view}`}`,
  help: (text = "") => `${BASE}/help${text && `?q=${encodeURIComponent(text)}`}`,
  article: (id: string) => `${BASE}/help/${encodeURIComponent(id)}`,
  news: `${BASE}/news`,
  connections: `${BASE}/connections`,
  settings: (section = "") => `${BASE}/settings${section && `/${section}`}`,
  form: (id: string, tab: EditorTab = "build") => `${form(id)}/${tab}`,
  /** The builder, with this question open. */
  question: (id: string, question: string) => `${form(id)}/build?question=${encodeURIComponent(question)}`,
  /** One answer, open beside the list. */
  answer: (id: string, answer: string) => `${form(id)}/answers?view=table&answer=${encodeURIComponent(answer)}`,
  /** The map of a form, or its quiz, its variables or the values from its link. */
  logic: (id: string, view = "map") => `${form(id)}/logic${view === "map" ? "" : `?view=${view}`}`,
  /** The emails and the words of a form: "thanks", "news", "words" or "sent". */
  messages: (id: string, view = "thanks") => `${form(id)}/messages${view === "thanks" ? "" : `?view=${view}`}`,
  /** How a form gets to people: "link", "emails", "site", "who" or "card". */
  share: (id: string, view = "link") => `${form(id)}/share${view === "link" ? "" : `?view=${view}`}`,
  report: (id: string) => `${form(id)}/report`,
  /** The page that others read. */
  openReport: (slug: string) => `${BASE}/report/${encodeURIComponent(slug)}`,
  preview: (id: string) => `${form(id)}/preview`,
  /** The page behind the link of an invite. */
  join: (code: string) => `${BASE}/join/${encodeURIComponent(code)}`,
  plans: `${BASE}/plans`,
  /** For someone who pays already. */
  changePlan: (plan = "", cycle = "") => `${BASE}/plans/change${plan && `?plan=${plan}&cycle=${cycle}`}`,
  cancelPlan: `${BASE}/plans/cancel`,
  invoice: (id: string) => `${BASE}/invoices/${encodeURIComponent(id)}`,
  checkout: (plan: string, cycle: string) => `${BASE}/checkout?plan=${plan}&cycle=${cycle}`,
  /** The page around a form that everyone can open. */
  openLanding: (slug: string) => `${BASE}/page/${encodeURIComponent(slug)}`,
  /** The page that people answer on. */
  open: (slug: string) => `${BASE}/to/${encodeURIComponent(slug)}`,
}

/** Where to go after signing in. Only a page of this app counts, never another site. */
export const nextPath = (search: string) => nextPathIn(search, BASE, paths)

/** Where the whole site is, also when it runs under an address of another one. For a link that leaves the app. */
export const siteOf = ({ origin, pathname }: { origin: string; pathname: string }) => origin + pathname.slice(0, Math.max(0, pathname.indexOf(BASE)))

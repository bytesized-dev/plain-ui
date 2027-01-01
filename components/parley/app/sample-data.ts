import { themeOfKit } from "@/lib/form-kit"
import { emptyContent, isSilent, START_SETTINGS, timesFrom, wayThrough, type FormAnswer, type FormContent, type FormQuestion, type FormRecord, type FormSentMail, type FormSource, type FormValue, type FormValues } from "@/lib/form-model"
import { mergePerson, personIn, type FormContact } from "@/lib/form-contacts"
import type { FormAddress } from "@/lib/form-share"
import type { ParleyAccount, ParleyContacts, ParleyData } from "@/components/parley/app/api"
import { PLAN_LIMITS } from "@/components/parley/app/options"
import { sampleTranslation } from "@/components/parley/app/sample-words"
import { TEMPLATES } from "@/components/parley/app/templates"
import { sampleLandings } from "@/components/parley/app/sample-landings"
import { sampleKits, STUDIO } from "@/components/parley/app/sample-kits"
import { themeOf } from "@/components/parley/app/themes"

/* A made-up pottery studio, so the pages have something to show. Nothing in here is about a real person. */

/** Where the pictures of the sample are, in `public/`. Without them a picture answer shows only its words. */
const SAMPLE_FOLDER = "/samples/parley"

/** The same studio on the free plan, with more answers than it has room for. */
export const FULL_ACCOUNT: ParleyAccount = { id: "full", name: "Ada Costa", email: "full@example.com", welcomed: true }
const isSample = (email: string) => email === SAMPLE_ACCOUNT.email || email === FULL_ACCOUNT.email
export const SAMPLE_ACCOUNT: ParleyAccount = { seenNews: "2026-12-05", id: "jo", name: "Jo Reyes", email: "jo@example.com", welcomed: true }

/** The end of the link of the report that is shared already. */
export const SAMPLE_REPORT = "k3v8q1zt6mwa"

const DAY = 86_400_000
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * 3_600_000).toISOString()
const template = (id: string): FormContent => structuredClone(TEMPLATES.find((one) => one.id === id)!.content)

/** Numbers that look like chance but are the same each time. */
function dice(seed: number) {
  let now = seed
  return () => {
    now = (now * 48271) % 2147483647
    return now / 2147483647
  }
}

/** The sign-up can be answered in Spanish too. */
const spring = () => ({ ...template("class-signup"), theme: { ...template("class-signup").theme, picture: `${SAMPLE_FOLDER}/wheel.webp` } })
const signUp = (content = spring()): FormContent => ({ ...content, translations: { es: sampleTranslation(content, "es") } })

const CLAY: FormContent = {
  ...emptyContent(),
  theme: themeOf("sunrise"),
  welcome: { title: "Find your clay", text: "Three questions, and you know which clay to start with.", button: "Start" },
  questions: [
    { id: "make", kind: "picture", title: "What do you want to make first?", required: true, options: [{ id: "bowl", label: "A bowl", leads: "stoneware", picture: `${SAMPLE_FOLDER}/bowl.webp` }, { id: "vase", label: "A vase", leads: "porcelain", picture: `${SAMPLE_FOLDER}/tall-vase.webp` }, { id: "tiles", label: "Tiles", leads: "earthenware", picture: `${SAMPLE_FOLDER}/tiles.webp` }, { id: "cup", label: "A cup", leads: "stoneware", picture: `${SAMPLE_FOLDER}/cup.webp` }] },
    { id: "hands", kind: "choice", title: "How do you like to work?", required: true, options: [{ id: "slow", label: "Slowly, with my hands", leads: "earthenware" }, { id: "wheel", label: "On the wheel", leads: "stoneware" }, { id: "both", label: "A bit of both", leads: "porcelain" }] },
    { id: "break", kind: "choice", title: "Something cracks in the kiln. What now?", required: true, options: [{ id: "laugh", label: "I laugh and start again", leads: "porcelain" }, { id: "sad", label: "I need a day", leads: "stoneware" }, { id: "tile", label: "It becomes a tile", leads: "earthenware" }] },
  ],
  endings: [
    { id: "stoneware", title: "Stoneware is for you", text: "It forgives a lot, and it holds hot soup.", again: true },
    { id: "porcelain", title: "Try porcelain", text: "It asks for patience, and gives light back.", again: true },
    { id: "earthenware", title: "Go for earthenware", text: "Warm, soft and kind to slow hands. It loves colour.", again: true },
  ],
  quiz: { by: "picks" },
}

const NEXT: FormContent = {
  ...emptyContent(),
  theme: themeOf("cobalt"),
  questions: [
    { id: "pick", kind: "picture", title: "Which one should we make next?", text: "You can pick two.", required: true, many: true, most: 2, options: [{ id: "a", label: "Night bowl", picture: `${SAMPLE_FOLDER}/night-bowl.webp` }, { id: "b", label: "Leaf plate", picture: `${SAMPLE_FOLDER}/leaf-plate.webp` }, { id: "c", label: "Tall vase", picture: `${SAMPLE_FOLDER}/tall-vase.webp` }, { id: "d", label: "Morning cup", picture: `${SAMPLE_FOLDER}/cup.webp` }] },
    { id: "price", kind: "number", title: "What would you pay for it, in dollars?", min: 5, max: 500 },
    { id: "mail", kind: "email", title: "Shall we tell you when it is ready?", text: "Leave this empty if not." },
  ],
  endings: [{ id: "thanks", title: "Noted", text: "The two with the most votes go into the kiln in May." }],
}

/* Not out yet, and the check finds something in it. */
const RULES: FormContent = {
  ...emptyContent(),
  theme: themeOf("letter"),
  questions: [
    { id: "who", kind: "contact", title: "Who are you?", required: true, parts: ["first", "last", "email"] },
    { id: "kiln", kind: "statement", title: "The kiln is hot, also when it is off", text: "Never open it by yourself, and keep children in the front room.", button: "Click here" },
    { id: "agree", kind: "consent", title: "Do you agree to the rules of the studio?", required: true },
    { id: "shelf", kind: "choice", title: "Which shelf would you like?", options: Array.from({ length: 14 }, (_, n) => ({ id: `shelf-${n + 1}`, label: `Shelf ${n + 1}` })) },
  ],
  endings: [{ id: "thanks", title: "Welcome to the studio", text: "Your shelf has your name on it." }],
}

type Plan = { id: string; name: string; space: string; slug: string; content: FormContent; live?: boolean; age: number; edited: number; settings?: Partial<FormRecord["settings"]>; views: number; count: number }

const PLANNED: Plan[] = [
  { id: "workshop", name: "After the workshop", space: "classes", slug: "after-the-workshop", content: { ...template("workshop"), hidden: ["class"] }, live: true, age: 88, edited: 0.2, views: 214, count: 128 },
  { id: "spring", name: "Spring class sign-up", space: "classes", slug: "spring-class", content: signUp(), live: true, age: 41, edited: 1, settings: {
      limit: 60, copy: true,
      mails: { thanks: { to: "", replyTo: "hello@fernhill.example.com", subject: "You are in, {{who}}", text: "Hi {{who}},\n\nYour place is kept. The door is open from half past nine. Bring an apron, and wear something that can get dirty.\n\nWrite back if anything changes.", answers: true, button: { label: "How to find us", link: "https://fernhill.example.com/visit" } } },
    }, views: 173, count: 47 },
  { id: "shops", name: "Wholesale enquiry", space: "shop", slug: "wholesale", content: template("wholesale"), live: true, age: 120, edited: 6, settings: { password: "stoneware" }, views: 96, count: 31 },
  { id: "next", name: "What should we make next?", space: "shop", slug: "what-next", content: NEXT, live: true, age: 12, edited: 3, settings: { closed: true, closedText: "The vote is over. The night bowl won, and it is in the shop from May." }, views: 402, count: 236 },
  { id: "clay", name: "Find your clay", space: "shop", slug: "find-your-clay", content: CLAY, live: true, age: 27, edited: 9, views: 188, count: 92 },
  { id: "quiz", name: "How well do you know clay?", space: "classes", slug: "know-your-clay", content: template("knowledge-quiz"), live: true, age: 19, edited: 2, views: 143, count: 84 },
  { id: "party", name: "What does a party cost?", space: "shop", slug: "party-price", content: { ...template("price"), hidden: ["source"], theme: { ...themeOfKit(STUDIO), button: "#17383f", corners: "soft" } }, live: true, age: 16, edited: 5, views: 88, count: 23 },
  { id: "rules", name: "Studio rules", space: "classes", slug: "studio-rules", content: RULES, age: 2, edited: 0.6, views: 0, count: 0 },
  { id: "lesson", name: "Private lesson", space: "classes", slug: "private-lesson", content: { ...template("private-lesson"), theme: themeOfKit(STUDIO) }, live: true, age: 34, edited: 4, views: 71, count: 18 },
]

const FIRST = ["Ada", "Ben", "Carla", "Dev", "Elif", "Femi", "Greta", "Hugo", "Ines", "Jun", "Kofi", "Lena", "Mateo", "Nora", "Omar", "Priya", "Quinn", "Rosa", "Sven", "Tala"]
const LAST = ["Almeida", "Brandt", "Costa", "Diallo", "Evans", "Fischer", "Garcia", "Haddad", "Ito", "Jensen", "Kaya", "Lund"]
/* What people wrote, by the id of the question. */
const WROTE: Record<string, string[]> = {
  home: ["Wedging before anything else", "Wet hands, dry clay", "How to centre without fighting it", "To stop when it is good", "Pulling a handle", "Slower wheel", "Compress the bottom"],
  more: ["A little more time on glazing, please.", "The room got cold after four.", "Smaller groups were great. Keep that.", "I would come back for a class about glaze only.", "Nothing. I slept so well after it.", "Write the drying times on the wall."],
  needs: ["I use a wheelchair, so a table I can roll under would help.", "I'm allergic to latex gloves.", "I may be ten minutes late, my train comes in at 9:50.", "My daughter comes with me. She is 14.", "No, looking forward to it!"],
  place: ["Kitchen & Co, Lisbon", "The Corner Table, Leeds", "Hotel Marisol, Valencia", "Oak and Linen, Portland", "Nordlys, Bergen", "Casa Tierra, Oaxaca"],
}

function valueFor(question: FormQuestion, roll: () => number, person: { first: string; last: string; email: string }): FormValue | undefined {
  const one = <T,>(list: T[]) => list[Math.floor(roll() * list.length)]
  /* The first choices are picked more than the last, as people do. */
  const early = <T,>(list: T[]) => list[Math.floor(roll() ** 1.6 * list.length)]
  const options = question.options ?? []
  /* Most people know most of a quiz. */
  if (question.right && roll() < 0.55) return question.kind === "yesno" ? question.right[0] === "true" : question.kind === "number" ? Number(question.right[0]) : question.options ? question.right : question.right[0]
  switch (question.kind) {
    case "text": return question.title.includes("name") ? person.first : one(WROTE[question.id] ?? ["Not sure yet", "Something small", "The usual"])
    case "long": return one(WROTE[question.id] ?? ["It was good.", "I would like to hear more about it.", "Ask me again next month."])
    case "email": return person.email
    case "phone": return `+1 555 01${Math.floor(10 + roll() * 89)}`
    case "link": return `https://${person.last.toLowerCase()}.example.com`
    case "number": return Math.round((question.min ?? 1) + roll() ** 3 * ((question.max ?? 400) - (question.min ?? 1)))
    case "date": return new Date(Date.now() + roll() * 60 * DAY).toISOString().slice(0, 10)
    case "slider": {
      const [min, step] = [question.min ?? 0, question.step ?? 1]
      return min + Math.round((roll() ** 1.6 * ((question.max ?? 100) - min)) / step) * step
    }
    case "tick": return roll() < 0.4 ? true : undefined
    case "signature": return { name: `${person.first} ${person.last}` }
    case "payment": return { id: `pay-${Math.floor(roll() * 1e9)}`, amount: String(question.price ?? 0), currency: question.currency ?? "USD", last4: "4242" }
    case "booking": return question.times && one(timesFrom(question.times, new Date(Date.now() - 20 * DAY).toISOString().slice(0, 10), 40, new Date(0)))
    case "yesno": return roll() < 0.76
    case "consent": return true
    case "rating": return Math.max(1, (question.max ?? 5) - Math.floor(roll() ** 2.4 * 4))
    case "scale": return Math.max(question.min ?? 0, (question.max ?? 10) - Math.floor(roll() ** 2 * 7))
    case "choice":
    case "picture": {
      const first = early(options).id
      const second = question.many && roll() < 0.5 ? early(options).id : first
      return [...new Set([first, second])]
    }
    case "dropdown": return [early(options).id]
    case "rank": return options.map((option, n) => ({ id: option.id, at: n + roll() * 3 })).sort((a, b) => a.at - b.at).map(({ id }) => id)
    case "grid": return Object.fromEntries((question.rows ?? []).map((row) => [row.id, options[Math.max(0, options.length - 1 - Math.floor(roll() ** 1.7 * options.length))].id]))
    case "contact": return Object.fromEntries((question.parts ?? []).map((part) => [part, { first: person.first, last: person.last, email: person.email, phone: `+1 555 01${Math.floor(10 + roll() * 89)}`, company: `${person.last} Studio` }[part] ?? ""]))
    default: return undefined
  }
}

/** Finished answers, and some of people who stopped on the way. */
function answersFor({ id, content, count, age }: Plan, seed: number): FormAnswer[] {
  const roll = dice(seed)
  const total = Math.round(count * 1.22)
  return Array.from({ length: total }, (_, n) => {
    const stops = n % 11 === 5 || n % 11 === 9
    const first = FIRST[Math.floor(roll() * FIRST.length)]
    const last = LAST[Math.floor(roll() * LAST.length)]
    const person = { first, last, email: `${first}.${last}@example.com`.toLowerCase() }
    const values: FormValues = {}
    const met = new Set<string>()
    let lastId: string | undefined
    for (;;) {
      const question = wayThrough(content, values).ids.map((one) => content.questions.find((q) => q.id === one)!).find((q) => !met.has(q.id))
      if (!question) break
      met.add(question.id)
      /* Long questions are where people leave. */
      if (stops && (roll() < (question.kind === "long" || question.kind === "contact" || question.kind === "email" ? 0.6 : 0.16) || question.id === content.questions.at(-1)?.id)) {
        lastId = question.id
        break
      }
      const value = isSilent(question.kind) || (!question.required && roll() < 0.35) ? undefined : valueFor(question, roll, person)
      if (value !== undefined) values[question.id] = value
    }
    /* More of them came lately than at the start. */
    const started = Date.now() - (roll() ** 1.5 * Math.min(age, 60) * DAY + roll() * 6 * 3_600_000) - 600_000
    const hidden = Object.fromEntries(content.hidden.map((name) => [name, (name === "source" ? ["newsletter", "poster", "a-friend"] : ["saturday", "tuesday", "gift"])[Math.floor(roll() * 3)]]))
    const way = wayThrough(content, values, hidden)
    const tags = [...way.tags, ...(n % 13 === 4 ? ["Write back"] : [])]
    const device = roll()
    return {
      id: `${id}-${n}`, formId: id, startedAt: new Date(started).toISOString(), values, score: way.score, variables: way.variables,
      hidden,
      device: device < 0.64 ? ("phone" as const) : device < 0.7 ? ("tablet" as const) : ("computer" as const),
      ...(lastId ? { lastId } : { finishedAt: new Date(started + (45 + met.size * (8 + roll() * 22)) * 1000).toISOString(), endingId: way.ending.id }),
      ...(n % 17 === 3 && { starred: true }),
      ...(tags.length > 0 && { tags }),
      ...(n % 41 === 8 && { spam: true }),
    }
  }).sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export function sampleAnswers(): FormAnswer[] {
  const all = PLANNED.flatMap((plan, n) => (plan.count ? answersFor(plan, 4211 + n * 977) : []))
  return all.filter((one) => !one.spam && isThisMonth(one.finishedAt)).length < 40 ? intoThisMonth(all, 40) : all
}
/** Fewer of them, so the free plan is a little over its limit. */
export function fullAnswers() {
  const all = sampleAnswers()
  const now = all.filter((one) => !one.spam && isThisMonth(one.finishedAt))
  if (now.length < 112) return intoThisMonth(all, 112)
  const kept = new Set(now.filter((_, n) => n % Math.max(1, Math.floor(now.length / 112)) === 0).slice(0, 112))
  return all.filter((one) => !now.includes(one) || kept.has(one))
}

/** A month that just began has not had that many yet, so the newest ones are moved into it, in the same order. */
function intoThisMonth(all: FormAnswer[], count: number) {
  const end = Date.now()
  const first = Date.parse(`${new Date(end).toISOString().slice(0, 7)}-01`)
  const newest = new Set(all.filter((one) => !one.spam && one.finishedAt).sort((a, b) => b.finishedAt!.localeCompare(a.finishedAt!)).slice(0, count))
  const share = (end - first) / (end - Math.min(...[...newest].map((one) => Date.parse(one.finishedAt!))))
  const moved = (iso: string) => new Date(end - (end - Date.parse(iso)) * share).toISOString()
  return all.map((one) => (newest.has(one) ? { ...one, startedAt: moved(one.startedAt), finishedAt: moved(one.finishedAt!) } : one))
}

const isThisMonth = (iso?: string) => !!iso && iso.slice(0, 7) === new Date().toISOString().slice(0, 7)

/** The emails that went out before today. */
export function sampleMails(forms: FormRecord[]): FormSentMail[] {
  const roll = dice(77)
  return forms.flatMap((form) => {
    if (form.id !== "spring") return []
    const people = Array.from({ length: 34 }, (_, n) => ({ first: FIRST[(n * 7) % FIRST.length], last: LAST[(n * 5) % LAST.length], at: n * 1.1 + 0.2 }))
    return people.flatMap(({ first, last, at }, n): FormSentMail[] => {
      const failed = n === 4 || n === 19
      return [
        { id: `news-${n}`, formId: form.id, kind: "news", to: "jo@example.com", subject: `New answer: ${form.name}`, at: ago(at), state: roll() < 0.8 ? "opened" : "sent" },
        { id: `thanks-${n}`, formId: form.id, kind: "thanks", to: `${first}.${last}@example.com`.toLowerCase(), subject: `You are in, ${first}`, at: ago(at), ...(failed ? { state: "failed", why: n === 4 ? "The mailbox is full." : "This address does not exist." } : { state: roll() < 0.66 ? "opened" : "sent" }) },
      ]
    })
  })
}

/** The people who left an address in a form, in a few groups. */
export function sampleContacts(forms: FormRecord[], answers: FormAnswer[]): ParleyContacts {
  if (!answers.length) return { contacts: [], groups: [], fields: [] }
  const met = new Map<string, FormContact>()
  const oldest = answers.filter((one) => one.finishedAt && !one.spam).toSorted((a, b) => a.finishedAt!.localeCompare(b.finishedAt!))
  for (const { formId, values, finishedAt } of oldest) {
    const content = forms.find((one) => one.id === formId)?.live
    const person = content && personIn(content, values)
    if (!person) continue
    const [first, last] = person.email.split("@")[0].split(".").map((one) => one[0].toUpperCase() + one.slice(1))
    const n = met.size
    const before = met.get(person.email) ?? {
      id: `contact-${n}`, email: person.email, name: n % 9 === 7 ? "" : `${first} ${last}`, phone: n % 4 === 2 ? `+1 555 01${10 + (n % 89)}` : "", company: formId === "shops" ? `${last} & Co` : "", note: n % 23 === 4 ? "Asked about the evening class. Write in spring." : "", addedAt: finishedAt!, from: "form" as const,
      groups: [...(formId === "shops" ? ["shops"] : n % 3 === 0 ? ["regulars"] : []), ...(n % 4 === 1 ? ["news"] : [])],
      fields: { ...(n % 5 === 2 && { since: String(2019 + (n % 6)) }), ...(n % 7 === 3 && { birthday: `19${70 + (n % 28)}-0${1 + (n % 9)}-1${n % 9}` }) },
      ...(n % 31 === 6 && { quiet: true }),
    }
    met.set(person.email, { ...mergePerson(before, person), lastAt: finishedAt })
  }
  return {
    contacts: [...met.values()].reverse(),
    groups: [{ id: "regulars", name: "Regulars" }, { id: "shops", name: "Shops" }, { id: "news", name: "Newsletter" }],
    fields: [{ id: "birthday", name: "Birthday", kind: "date" }, { id: "since", name: "Member since", kind: "number" }],
  }
}

/** What an account starts with. Only the sample account has forms in it. */
const SOURCES: FormSource[] = [
  { id: "s1", name: "Newsletter", key: "newsletter", views: 64, answers: 21 },
  { id: "s2", name: "Code on the shop door", key: "shop-door", views: 38, answers: 9 },
]
const ADDRESS: FormAddress = {
  id: "address-1", host: "forms.fernhill.example", ready: true, checkedAt: ago(30),
  records: [{ type: "CNAME", name: "forms.fernhill.example", value: "forms.plainui.example", found: true }, { type: "TXT", name: "_check.forms.fernhill.example", value: "form-check=8f2kq71mzx04", found: true }],
}

export function sampleData(account: ParleyAccount, answers: FormAnswer[]): ParleyData {
  const filled = isSample(account.email)
  const pays = account.email === SAMPLE_ACCOUNT.email
  const finished = (id: string) => answers.filter((answer) => answer.formId === id && answer.finishedAt && !answer.spam).length
  const log = (n: number, ok: boolean, said: string) => ({ id: `d${n}`, at: ago(n * 0.7), ok, said })
  const to = { name: "Fernhill Studio", address: "12 Kiln Lane\nPortland, OR 97201", taxId: "", email: account.email }
  const plan = pays ? "team" : "free"
  const renews = new Date(Date.now() + 19 * DAY).toISOString()
  return {
    account,
    preferences: { uses: filled ? ["feedback", "signups"] : [], organization: filled ? "Fernhill Studio" : "", replyTo: account.email, theme: "plum", language: "en", notifyAnswers: true, weeklyMail: true, newsMail: false },
    spaces: filled ? [{ id: "classes", name: "Classes" }, { id: "shop", name: "Shop", ...(pays && { people: [{ id: "theo", access: "edit" as const }] }) }] : [{ id: "mine", name: "My forms" }],
    forms: filled
      ? PLANNED.map((form) => ({
          id: form.id, name: form.name, spaceId: form.space, slug: form.slug, createdAt: ago(form.age + 1), updatedAt: ago(form.edited), draft: form.content,
          ...(form.live && { live: form.content, publishedAt: ago(form.edited) }),
          settings: { ...START_SETTINGS, ...form.settings },
          invites: form.id === "spring" ? [{ id: "i1", email: "ada.costa@example.com", sentAt: ago(8), answered: true }, { id: "i2", email: "omar.ito@example.com", sentAt: ago(8) }] : [],
          ...(form.id === "spring" && { sources: SOURCES }),
          connections:
            form.id === "spring"
              ? [{ id: "c1", app: "sheet", target: "Spring class", on: true, log: [log(1, true, "Row added"), log(2, true, "Row added"), log(4, true, "Row added")] }, { id: "c2", app: "webhook", target: "https://studio.example.com/hooks/class", on: true, log: [log(1, false, "500 Server error"), log(2, true, "200 OK"), log(4, true, "200 OK")] }]
              : [],
          views: form.views,
          answers: finished(form.id),
          ...(form.id === "workshop" && {
            saved: [{ id: "v1", name: "To write back to", filter: { tag: "Write back" } }, { id: "v2", name: "Did not finish", filter: { state: "stopped" as const, days: 30 } }],
            report: { on: true, slug: SAMPLE_REPORT, title: "How our workshops went", text: "What people told us after their class. We read every line, and the glazing table moves next month.", numbers: true, texts: true, hide: [] },
          }),
        }))
      : [],
    members: pays
      ? [{ id: "jo", name: "Jo Reyes", email: account.email, role: "owner" }, { id: "mina", name: "Mina Okafor", email: "mina@example.com", role: "admin" }, { id: "theo", name: "Theo Lindqvist", email: "theo@example.com", role: "member" }, { id: "sam", name: "", email: "sam@example.com", role: "viewer", invited: true }]
      : [{ id: account.id, name: account.name, email: account.email, role: "owner" }],
    usage: { plan: pays ? "Team" : "Free", answers: { used: filled && !pays ? PLAN_LIMITS.free + 12 : pays ? answers.filter((answer) => !answer.spam && isThisMonth(answer.finishedAt)).length : 0, limit: PLAN_LIMITS[plan] }, seats: pays ? 5 : 1 },
    billing: pays ? { plan: "team", cycle: "monthly", amount: 7500, renewsAt: renews, card: { brand: "Visa", last4: "4242", expires: "08 / 29" }, invoices: [1, 2, 3].map((n) => ({ id: `P-${1043 - n}`, date: ago(n * 30 - 19), amount: 7500, paid: true, lines: [{ text: "Team, 5 people, one month", amount: 7500 }], to, card: "Visa, ends in 4242" })), to } : { plan: "free", cycle: "monthly", invoices: [] },
    connections: filled ? { sheet: account.email } : ({} as Record<string, string>),
    keys: filled ? [{ id: "k1", name: "Website", last4: "9f2c", createdAt: ago(64), usedAt: ago(0.1) }] : [],
    kits: filled ? sampleKits : [],
    landings: filled ? sampleLandings() : [],
    addresses: filled ? [ADDRESS] : [],
    security: { twoStep: false, sessions: [{ id: "here", device: "This browser", place: "Here", seen: "now", here: true }, ...(filled ? [{ id: "phone", device: "Safari on an iPhone", phone: true, place: "Lisbon", seen: "2 days ago" }] : [])] },
  }
}

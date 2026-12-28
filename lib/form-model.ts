export type FormKind =
  | "text" | "long" | "email" | "phone" | "link" | "number" | "date"
  | "choice" | "dropdown" | "picture" | "yesno" | "consent"
  | "rating" | "scale" | "slider" | "rank" | "grid"
  | "contact" | "address" | "file" | "voice" | "video"
  | "tick" | "signature" | "payment" | "booking" | "statement"

/*
 * What a form is, and all that can be worked out about one without a page: the
 * next question, what is wrong with an answer, the points, the way someone took,
 * and an answer as text. No React in here, so your server can check with the
 * same functions what a browser sends.
 */

export type FormOption = { id: string; label: string; /** Counted when it is picked. */ points?: number; /** The ending it speaks for, in a quiz that ends on what was picked most. */ leads?: string; /** An address, or "art:" and the name of a drawing. */ picture?: string }

/** One thing a rule looks at. `about` is the id of a question or of a variable, "score", or "hidden:" and the name of a value from the link. */
export type FormTest = { about: string; is: FormTestKind; value: string }
export type FormTestKind = "is" | "not" | "has" | "over" | "under" | "answered" | "empty"

/** Where to go when the tests are true. `goTo` is the id of a later question or of an ending. */
export type FormRule = { id: string; match: "all" | "any"; tests: FormTest[]; goTo: string }

/** A number or a text that the answers change, such as a price. `start` is what it is before the first question. */
export type FormVariable = { id: string; name: string; kind: "number" | "text"; start: string }
export type FormVariables = Record<string, string | number>
/**
 * What else happens after a question. Every one whose tests are true is done, in order,
 * and one without tests always. `about` is a variable or "score". `value` is a number, a
 * text, or "{{id}}" for an answer. For a tag it is the tag.
 */
export type FormAct = { id: string; match: "all" | "any"; tests: FormTest[]; does: "add" | "take" | "times" | "set" | "tag"; about: string; value: string }
/**
 * What decides the ending: how many answers are right, the points, or the ending that was
 * picked most. `tell` says after each question if it was right, and `review` lists all of them at the end.
 */
export type FormQuiz = { by: "right" | "points" | "picks"; tell?: boolean; review?: boolean }

export type FormQuestion = {
  id: string
  kind: FormKind
  title: string
  text?: string
  required?: boolean
  options?: FormOption[]
  /** More than one can be picked. */
  many?: boolean
  /** The fewest and the most that can be picked, with `many`. */
  least?: number
  most?: number
  /** They can write an answer that is not in the list. */
  other?: boolean
  /** "None of these" is one of the choices. It takes the others out. */
  none?: boolean
  shuffle?: boolean
  /** The lowest number, or the lowest step of a scale. */
  min?: number
  /** The highest number, the most letters, the highest step of a rating or a scale, or the most seconds of a recording. */
  max?: number
  /** How far a slider moves at a time. */
  step?: number
  /** Beside a number, such as "$" or "km". */
  unit?: string
  /** The unit stands in front of the number. */
  unitFirst?: boolean
  /** In the empty field, as an example. */
  placeholder?: string
  /** What a text has to look like: "A" is a letter, "9" a number, "*" either one, and the rest is as it is. "AA-9999". */
  shape?: string
  /** The first and the last day that counts, as yyyy-mm-dd or "today". */
  after?: string
  before?: string
  /** The words at the two ends of a scale. */
  low?: string
  high?: string
  /** The lines of a grid. Its columns are the options. */
  rows?: { id: string; label: string }[]
  /** Which fields a contact or an address asks for. */
  parts?: string[]
  /** The words beside the box of a tick. */
  label?: string
  /** What a payment costs, in the smallest unit: 1250 is $12.50. */
  price?: number
  currency?: string
  /** The times people can book. `days` are weekdays, 0 is Sunday. `from` and `to` are the clock where you are, in `zone`. */
  times?: { minutes: number; days: number[]; from: string; to: string; zone: string }
  /** On the same page as the question before it. */
  joined?: boolean
  /** The words on the button that goes on. */
  button?: string
  rules?: FormRule[]
  /** Points, variables and tags that change here. */
  acts?: FormAct[]
  /** In a quiz: the ids of the right choices, "true" or "false", or every text that counts as right. */
  right?: string[]
  /** In a quiz: why it is right. */
  explain?: string
  /** Where everyone else goes. Without it, the question below. */
  next?: string
}

export type FormEnding = { id: string; title: string; text?: string; button?: { label: string; href: string }; /** Offers to fill it in once more. */ again?: boolean; /** In a quiz: from how many points or right answers on. */ from?: number }

export type FormTheme = {
  id: string
  name: string
  /** A value of PARLEY_FONTS. */
  font: string
  /** The background, the questions, the answers and the buttons, as #rrggbb. */
  page: string
  ink: string
  answer: string
  button: string
  corners: "square" | "soft" | "round"
  align: "start" | "center"
  size: "small" | "medium" | "large"
  /** A drawing or a picture beside the questions. */
  picture?: string
  /** Over the questions and in the emails. `alt` is what it says, for someone who can't see it. */
  logo?: FormLogo
}
/** `src` is the address of a picture. */
export type FormLogo = { src: string; alt: string }

/** One text in another language. `from` is what it said when it was translated, so an old one can be found. */
export type FormTranslated = { text: string; from: string }
/** The texts of a form in one language, by the keys of `textsIn` in lib/form-translate. */
export type FormTranslation = Record<string, FormTranslated>

export type FormContent = {
  welcome: { title: string; text?: string; button: string } | null
  questions: FormQuestion[]
  /** There is always one. The first is for everyone no rule sends elsewhere. */
  endings: FormEnding[]
  theme: FormTheme
  /** Names read from the link, such as ?plan=pro. They are kept with the answer. */
  hidden: string[]
  variables?: FormVariable[]
  quiz?: FormQuiz
  progress: boolean
  numbers: boolean
  language: string
  /** Your own words in place of the ones that come with the language, such as { next: "Go on" }. */
  words?: Record<string, string>
  /** The same form in other languages. People pick one when they answer. */
  translations?: Record<string, FormTranslation>
  /** Only in what `inLanguage` makes: the form it was made from. Its rules and its points decide, so every language goes the same way. */
  origin?: FormContent
}

export type FormFile = { name: string; size: number; url?: string }
export type FormValue = string | number | boolean | string[] | FormFile[] | Record<string, string>
export type FormValues = Record<string, FormValue>

/** One person's way through a form. Without `finishedAt` they stopped at `lastId`. */
export type FormAnswer = {
  id: string
  formId: string
  startedAt: string
  /** When the last part of an answer that is not finished came in. */
  changedAt?: string
  finishedAt?: string
  lastId?: string
  endingId?: string
  values: FormValues
  hidden: Record<string, string>
  score: number
  variables?: FormVariables
  device: "phone" | "tablet" | "computer"
  starred?: boolean
  tags?: string[]
  /** Sent by a machine or as a joke. It is kept, and counts nowhere. */
  spam?: boolean
  /** The key of the link they came by. */
  source?: string
  /** The language they answered in, when it is not the one of the form. */
  language?: string
}

/** In front of the text of an answer that was not in the list. */
export const OTHER = "other:"
/** The answer "None of these". */
export const NONE = "none:"
/** In front of the name of a value from the link. */
export const HIDDEN = "hidden:"

export const CONTACT_PARTS = ["first", "last", "email", "phone", "company"]
export const ADDRESS_PARTS = ["street", "city", "region", "postcode", "country"]

const PICKS: FormKind[] = ["choice", "dropdown", "picture", "rank"]
export const hasOptions = (kind: FormKind) => PICKS.includes(kind) || kind === "grid"
const isPick = (kind: FormKind) => PICKS.includes(kind)
/** The answer is a number, so it has an average. */
export const isNumeric = (kind: FormKind) => ["number", "rating", "scale", "slider"].includes(kind)
/** The answer is a list of files. */
export const isFiles = (kind: FormKind) => ["file", "voice", "video"].includes(kind)
/** Nothing is answered on it. */
export const isSilent = (kind: FormKind) => kind === "statement"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const makeId = (prefix: string) => `${prefix}${Math.random().toString(36).slice(2, 9)}`

export function isEmpty(value: FormValue | undefined) {
  if (value === undefined || value === "") return true
  if (typeof value === "string") return !value.trim()
  if (Array.isArray(value)) return value.length === 0
  return typeof value === "object" && Object.values(value).every((part) => !part.trim())
}

/** Whether a value has the shape this kind of question gives. An answer from before the kind was changed may not. */
export function fits({ kind, rows }: FormQuestion, value: FormValue | undefined) {
  if (kind === "yesno" || kind === "consent") return typeof value === "boolean"
  /* A box that is not ticked is no answer. */
  if (kind === "tick") return value === true
  if (kind === "rating" || kind === "scale" || kind === "slider") return typeof value === "number"
  if (kind === "number") return typeof value === "number" || typeof value === "string"
  if (isPick(kind)) return Array.isArray(value) && value.every((one) => typeof one === "string")
  if (isFiles(kind)) return Array.isArray(value) && value.every((one) => typeof one === "object")
  if (kind === "booking") return typeof value === "string" && isTime(value)
  if (kind === "signature" || kind === "payment") return typeof value === "object" && !Array.isArray(value) && (kind === "payment" ? !!value.id : !!value.name || isInk(value.path))
  if (kind === "grid" || kind === "contact" || kind === "address") {
    if (typeof value !== "object" || Array.isArray(value)) return false
    const keys = kind === "grid" ? (rows ?? []).map((row) => row.id) : kind === "contact" ? CONTACT_PARTS : ADDRESS_PARTS
    return Object.keys(value).some((key) => keys.includes(key))
  }
  return typeof value === "string"
}

const daysOn = (days: number) => new Date(Date.now() + days * 864e5)

/** What is wrong with an answer, as a key of the words in lib/form-words, or null. `n` goes into the words. */
export type FormProblem = { key: "needed" | "email" | "phone" | "link" | "number" | "least" | "most" | "long" | "date" | "consent" | "all" | "fields" | "other" | "picks" | "few" | "shape" | "early" | "late" | "tick" | "sign" | "pay" | "gone"; n?: number | string }

const isTime = (text: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))
/** Only the moves of a pen. What a browser sends is drawn on your page, so nothing else gets in. */
export const isInk = (path: unknown): path is string => typeof path === "string" && path.length < 60_000 && /^M[\d .MQLh-]+$/.test(path)

const SHAPES: Record<string, RegExp> = { A: /\p{L}/u, "9": /\d/, "*": /[\p{L}\d]/u }
export const hasShape = (text: string, shape: string) => {
  const [is, wanted] = [Array.from(text), Array.from(shape)]
  return is.length === wanted.length && wanted.every((one, n) => (SHAPES[one] ? SHAPES[one].test(is[n]) : one === is[n]))
}

/** A day of this calendar as yyyy-mm-dd. */
const dayOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
export const dayIn = (day: string | undefined, now = new Date()) => (day === "today" ? dayOf(now) : day)

/** `slack` is how many days "today" may be off. Give it 1 on a server, where it can be another day than where they are. */
export function problemWith(question: FormQuestion, value: FormValue | undefined, slack = 0): FormProblem | null {
  const { kind, required, min, max } = question
  if (isSilent(kind)) return null
  if (kind === "consent") return required && value !== true ? { key: "consent" } : null
  if (kind === "tick") return required && value !== true ? { key: "tick" } : null
  if (isEmpty(value)) return required ? { key: kind === "signature" ? "sign" : kind === "payment" ? "pay" : "needed" } : null
  if (typeof value === "string") {
    const text = value.trim()
    if (kind === "email" && !EMAIL.test(text)) return { key: "email" }
    if (kind === "phone" && (!/^[+\d\s().-]+$/.test(text) || text.replace(/\D/g, "").length < 7)) return { key: "phone" }
    if (kind === "link" && !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+([/?#]\S*)?$/i.test(text)) return { key: "link" }
    if ((kind === "date" && Number.isNaN(Date.parse(text))) || (kind === "booking" && !isTime(text))) return { key: "date" }
    if (kind === "date") {
      const [first, last] = [dayIn(question.after, daysOn(-slack)), dayIn(question.before, daysOn(slack))]
      if (first && text < first) return { key: "early", n: first }
      if (last && text > last) return { key: "late", n: last }
    }
    /* It is over, or the hours changed since it was picked. */
    if (kind === "booking" && question.times && !timesFrom(question.times, text.slice(0, 10), 1).includes(text)) return { key: "gone" }
    if (kind === "text" && question.shape && !hasShape(text, question.shape)) return { key: "shape", n: question.shape }
    if ((kind === "text" || kind === "long") && max && Array.from(value).length > max) return { key: "long", n: max }
    /* The field of a number keeps what was typed until it is one. */
    if (isNumeric(kind)) return { key: "number" }
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return { key: "number" }
    if (min !== undefined && value < min) return { key: "least", n: min }
    if (max !== undefined && value > max) return { key: "most", n: max }
  }
  if (isPick(kind) && Array.isArray(value)) {
    const picked = value as string[]
    if (picked.some((one) => one.startsWith(OTHER) && !one.slice(OTHER.length).trim())) return { key: "other" }
    if (kind === "rank" && picked.length < (question.options?.length ?? 0)) return { key: "all" }
    if (question.many && question.least && picked.length < question.least && !picked.includes(NONE)) return { key: "few", n: question.least }
    if (question.many && question.most && picked.length > question.most) return { key: "picks", n: question.most }
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    if (kind === "signature" && !fits(question, value)) return { key: "sign" }
    if (kind === "payment" && !value.id) return { key: "pay" }
    if (kind === "grid" && required && question.rows?.some((row) => !value[row.id])) return { key: "all" }
    if (kind === "contact" || kind === "address") {
      if (value.email?.trim() && !EMAIL.test(value.email.trim())) return { key: "email" }
      if (required && question.parts?.some((part) => part !== "company" && part !== "region" && !value[part]?.trim())) return { key: "fields" }
    }
  }
  return null
}

const partsOfValue = (value: FormValue | undefined) => (value === undefined ? [] : Array.isArray(value) ? value.map((one) => (typeof one === "string" ? one : one.name)) : typeof value === "object" ? Object.values(value) : [String(value)])

/** What a test or a step looks at: the points, a variable, a value from the link, or an answer. */
type Known = { values: FormValues; score: number; variables: FormVariables; hidden: Record<string, string> }
const lookUp = (about: string, { values, score, variables, hidden }: Known): FormValue | undefined => (about === "score" ? score : about.startsWith(HIDDEN) ? hidden[about.slice(HIDDEN.length)] : (variables[about] ?? values[about] ?? hidden[about]))

/** The number in a text someone typed: "1,000", "2.50" and "1,5" too. Nothing when it is not one. */
export function readNumber(text: string) {
  const plain = text.trim().replace(/\s/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".")
  return /^[+-]?\d+(\.\d+)?$/.test(plain) ? Number(plain) : undefined
}

function isTrue(test: FormTest, known: Known) {
  const value = lookUp(test.about, known)
  if (test.is === "answered") return !isEmpty(value)
  if (test.is === "empty") return isEmpty(value)
  if (test.is === "over") return typeof value === "number" && value > (readNumber(test.value) ?? NaN)
  if (test.is === "under") return typeof value === "number" && value < (readNumber(test.value) ?? NaN)
  const parts = partsOfValue(value).map((part) => part.trim().toLowerCase())
  const wanted = test.value.trim().toLowerCase()
  if (test.is === "has") return !!wanted && parts.some((part) => part.includes(wanted))
  const same = parts.includes(wanted)
  return test.is === "is" ? same : !same
}
const allTrue = (tests: FormTest[], match: FormRule["match"], known: Known) => tests[match === "any" ? "some" : "every"]((test) => isTrue(test, known))

/** Whether a whole answer passes these tests. */
export function passes(content: FormContent, { values, hidden }: Pick<FormAnswer, "values" | "hidden">, tests: FormTest[], match: FormRule["match"]) {
  const { ids, score, variables } = wayThrough(content, values, hidden)
  return allTrue(tests, match, { values: Object.fromEntries(ids.flatMap((id) => (id in values ? [[id, values[id]]] : []))), score, variables, hidden })
}

/* ---- Quizzes ---- */

/** What counts as right, without the choices that are gone. */
const rightOf = ({ right = [], options }: FormQuestion) => (options ? right.filter((one) => options.some((option) => option.id === one)) : right)
/** Whether an answer is right. Nothing when the question has no right answer, or was not answered. */
export function isRight(question: FormQuestion, value: FormValue | undefined): boolean | undefined {
  const right = rightOf(question)
  if (!right.length || !canBeRight(question.kind)) return undefined
  if (isEmpty(value)) return false
  if (question.many && Array.isArray(value)) return value.length === right.length && right.every((one) => (value as string[]).includes(one))
  /* A typed answer counts in any case, and with or without spaces around it. */
  const same = (text: string) => text.trim().toLowerCase()
  if (question.kind === "number") return right.some((one) => readNumber(one) === readNumber(String(value)))
  return partsOfValue(value).some((part) => right.some((one) => same(one) === same(part)))
}
/** Kinds that can have a right answer. */
export const canBeRight = (kind: FormKind) => ["choice", "dropdown", "picture", "yesno", "text", "number"].includes(kind)

/** The right answer in words. */
export const sayRight = (question: FormQuestion, yes = "Yes", no = "No") =>
  rightOf(question).map((one) => (question.kind === "yesno" ? (one === "true" ? yes : no) : question.kind === "number" ? sayUnit(question, one) : (question.options?.find((option) => option.id === one)?.label ?? one))).join(question.many ? ", " : " / ")

function pointsFor(content: FormContent, question: FormQuestion, value: FormValue | undefined) {
  if (content.quiz?.by === "right") return isRight(question, value) ? 1 : 0
  if (!isPick(question.kind) || question.kind === "rank" || !Array.isArray(value)) return 0
  return (question.options ?? []).reduce((sum, option) => sum + ((value as string[]).includes(option.id) ? (option.points ?? 0) : 0), 0)
}

/** The points of these questions: what was picked, or how many are right in a quiz with right answers. */
export const scoreOf = (content: FormContent, values: FormValues, ids: string[]) => content.questions.reduce((sum, question) => sum + (ids.includes(question.id) ? pointsFor(content, question, values[question.id]) : 0), 0)

/** Where someone ends whom no rule sends elsewhere. In a quiz the points or the picks decide. */
function endingFor(content: FormContent, ids: string[], { values, score }: Known): FormEnding {
  const { endings, quiz } = content
  if (quiz?.by === "picks") {
    const votes = new Map<string, number>()
    for (const question of content.questions) {
      const value = values[question.id]
      if (!ids.includes(question.id) || !Array.isArray(value)) continue
      for (const option of question.options ?? []) if (option.leads && (value as string[]).includes(option.id)) votes.set(option.leads, (votes.get(option.leads) ?? 0) + 1)
    }
    const most = Math.max(0, ...votes.values())
    return (most && endings.find((one) => votes.get(one.id) === most)) || endings[0]
  }
  if (!quiz) return endings[0]
  /* The highest one they reached. An ending that starts at no number is for everyone below. */
  return endings.reduce((best, one) => ((one.from ?? -Infinity) <= score && (one.from ?? -Infinity) > (best.from ?? -Infinity) ? one : best), endings.find((one) => one.from === undefined) ?? endings.toSorted((a, b) => a.from! - b.from!)[0])
}

/* ---- Variables ---- */

const tidy = (n: number) => Math.round(n * 1e6) / 1e6
/** The number of a step: typed, or "{{id}}" for an answer, a variable, a value from the link or the points. Nothing when there is none. */
function numberFrom(text: string, known: Known) {
  const id = /^\{\{([^{}]+)\}\}$/.exec(text.trim())?.[1]
  const value = id ? lookUp(id, known) : text
  return typeof value === "number" ? value : typeof value === "string" ? readNumber(value) : undefined
}

export const startOf = ({ kind, start }: FormVariable) => (kind === "number" ? (readNumber(start) ?? 0) : start)

export type FormWay = { ids: string[]; ending: FormEnding; score: number; variables: FormVariables; tags: string[] }

/**
 * The questions someone meets with these answers, in order, and the ending they
 * reach, with the points, the variables and the tags they got on the way. A jump
 * only goes forward, so a form always ends. With `before`, it stops in front of that
 * question: what someone has when they see it.
 */
export function wayThrough(content: FormContent, values: FormValues, hidden: Record<string, string> = {}, before?: string): FormWay {
  /* A rule may ask for the words of a choice, and those are the same in every language. */
  if (content.origin) return wayThrough(content.origin, values, hidden, before)
  const { questions, endings } = content
  const ids: string[] = []
  const tags = new Set<string>()
  /* Only what they met counts. An answer from a way they left does not. */
  const known: Known = { values: {}, score: 0, variables: Object.fromEntries((content.variables ?? []).map((one) => [one.id, startOf(one)])), hidden }
  const done = (ending: FormEnding): FormWay => ({ ids, ending, score: known.score, variables: known.variables, tags: [...tags] })
  let at = 0
  while (at < questions.length) {
    const question = questions[at]
    if (question.id === before) break
    ids.push(question.id)
    if (question.id in values) known.values[question.id] = values[question.id]
    known.score = tidy(known.score + pointsFor(content, question, values[question.id]))
    for (const act of question.acts ?? []) {
      if (!allTrue(act.tests, act.match, known)) continue
      if (act.does === "tag") {
        if (act.value.trim()) tags.add(act.value.trim())
        continue
      }
      const before = act.about === "score" ? known.score : known.variables[act.about]
      if (before === undefined) continue
      if (typeof before === "string") {
        known.variables[act.about] = fillIn(act.value, content, known.values, hidden, known)
        continue
      }
      const by = numberFrom(act.value, known)
      if (by === undefined) continue
      const after = tidy(act.does === "add" ? before + by : act.does === "take" ? before - by : act.does === "times" ? before * by : by)
      if (act.about === "score") known.score = after
      else known.variables[act.about] = after
    }
    const rule = question.rules?.find((one) => one.tests.length > 0 && allTrue(one.tests, one.match, known))
    let next = at + 1
    for (const target of [rule?.goTo, question.next]) {
      if (!target) continue
      const ending = endings.find((one) => one.id === target)
      if (ending) return done(ending)
      const place = questions.findIndex((one) => one.id === target)
      if (place > at) {
        next = place
        break
      }
    }
    at = next
  }
  return done(endingFor(content, ids, known))
}

/**
 * The questions of a way as pages. A question that is `joined` stands under the one
 * before it, also when a rule skips one that was between them.
 */
export function pagesOf({ questions }: FormContent, ids: string[]): string[][] {
  const pages: string[][] = []
  let before = -1
  for (const id of ids) {
    const at = questions.findIndex((one) => one.id === id)
    if (before >= 0 && questions.slice(before + 1, at + 1).every((one) => one.joined)) pages.at(-1)!.push(id)
    else pages.push([id])
    before = at
  }
  return pages
}

const pad = (n: number) => String(n).padStart(2, "0")
const minutesOf = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5))

/** Every time of these days that is still to come, as yyyy-mm-ddThh:mm. Your server takes out the ones that are gone. */
export function timesFrom(times: NonNullable<FormQuestion["times"]>, from: string, days: number, now = new Date()): string[] {
  const all: string[] = []
  const at = new Date(`${from}T12:00`)
  /* The clock where the owner is, so someone in another country is not offered a time that is over. */
  const here = nowIn(times.zone, now)
  for (let n = 0; n < days; n++, at.setDate(at.getDate() + 1)) {
    if (!times.days.includes(at.getDay())) continue
    for (let minute = minutesOf(times.from); times.minutes > 0 && minute + times.minutes <= minutesOf(times.to); minute += times.minutes) {
      const time = `${dayOf(at)}T${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`
      if (time > here) all.push(time)
    }
  }
  return all
}

/** The clock of whoever looks at this, such as "Europe/Lisbon". */
export const zoneHere = () => new Intl.DateTimeFormat().resolvedOptions().timeZone

/** Now, as yyyy-mm-ddThh:mm on the clock of a place such as "Europe/Lisbon". */
export function nowIn(zone: string, now = new Date()) {
  try {
    return now.toLocaleString("sv-SE", { timeZone: zone }).slice(0, 16).replace(" ", "T")
  } catch {
    return now.toLocaleString("sv-SE").slice(0, 16).replace(" ", "T")
  }
}

/** Money from the smallest unit: 1250 is "$12.50". */
export function sayMoney(amount: number, currency = "USD", locale = "en-US") {
  try {
    const format = new Intl.NumberFormat(locale, { style: "currency", currency })
    return format.format(amount / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2))
  } catch {
    return `${amount / 100} ${currency}`
  }
}

/** A number with the unit of its question: "$40" or "12 km". */
export const sayUnit = ({ unit, unitFirst }: FormQuestion, value: number | string) => (!unit ? String(value) : unitFirst ? `${unit}${value}` : `${value}${/^[%°]/.test(unit) ? "" : " "}${unit}`)

/** An answer as text, the way a table shows it. */
export function sayValue(question: FormQuestion, value: FormValue | undefined, yes = "Yes", no = "No"): string {
  if (isEmpty(value)) return ""
  if (typeof value === "boolean") return value ? yes : no
  const label = (id: string) => (id === NONE ? "None of these" : id.startsWith(OTHER) ? id.slice(OTHER.length) : (question.options?.find((option) => option.id === id)?.label ?? id))
  if (Array.isArray(value)) return value.map((one) => (typeof one === "string" ? label(one) : one.name)).join(", ")
  if (typeof value === "object") {
    if (question.kind === "signature") return value.name ? `Signed by ${value.name}` : "Signed by hand"
    if (question.kind === "payment") return `${sayMoney(Number(value.amount) || 0, value.currency)} paid${value.last4 ? ` with the card ending in ${value.last4}` : ""}`
    if (question.kind === "grid") return (question.rows ?? []).filter((row) => value[row.id]).map((row) => `${row.label}: ${label(value[row.id])}`).join(", ")
    const parts = Object.values(value).filter((part) => part.trim())
    return question.kind === "contact" ? [[value.first, value.last].filter(Boolean).join(" "), value.email, value.phone, value.company].filter(Boolean).join(", ") : parts.join(", ")
  }
  if (question.kind === "date") {
    const date = new Date(`${value}T00:00`)
    return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date)
  }
  if (question.kind === "booking" && isTime(String(value))) return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(String(value)))
  return isNumeric(question.kind) ? sayUnit(question, String(value)) : String(value)
}

/** Puts earlier answers and values from the link into a text: "Hi {{name}}". */
export function fillIn(text: string, content: FormContent, values: FormValues, hidden: Record<string, string> = {}, known?: Pick<FormWay, "score" | "variables">) {
  return text.replace(/\{\{([^{}]+)\}\}/g, (_, key: string) => {
    const question = content.questions.find((one) => one.id === key)
    if (!question) {
      if (key !== "score" && !content.variables?.some((one) => one.id === key)) return hidden[key] ?? ""
      known ??= wayThrough(content, values, hidden)
      const value = key === "score" ? known.score : known.variables[key]
      return typeof value === "number" ? value.toLocaleString("en-US", { maximumFractionDigits: 2 }) : (value ?? "")
    }
    const value = values[key]
    if (question.kind === "contact" && typeof value === "object" && !Array.isArray(value)) return value.first?.trim() ?? ""
    return sayValue(question, value)
  })
}

/** The same text for someone who edits it: the name of the question stands where the answer goes. */
export function nameIn(text: string, content: FormContent) {
  return text.replace(/\{\{([^{}]+)\}\}/g, (_, key: string) => {
    const place = content.questions.findIndex((one) => one.id === key)
    return place >= 0 ? `[answer ${place + 1}]` : key === "score" ? "[points]" : `[${content.variables?.find((one) => one.id === key)?.name ?? key}]`
  })
}

/** The other way around: "[answer 2]" becomes the place that answer goes. */
export function idsIn(text: string, content: FormContent) {
  return text.replace(/\[(?:answer (\d+)|([^[\]]+))\]/g, (all, place?: string, name?: string) => {
    const id = place ? content.questions[Number(place) - 1]?.id : (content.variables?.find((one) => one.name === name)?.id ?? content.hidden.find((one) => one === name) ?? (name === "points" ? "score" : undefined))
    return id ? `{{${id}}}` : all
  })
}

/* ---- Rules in words ---- */

const IS: { is: FormTestKind; label: string }[] = [{ is: "is", label: "is" }, { is: "not", label: "is not" }]
const HAS: { is: FormTestKind; label: string } = { is: "has", label: "has the words" }
const GIVEN: { is: FormTestKind; label: string }[] = [{ is: "answered", label: "has an answer" }, { is: "empty", label: "was skipped" }]

/** What a rule can look at in an answer to this question. Leave the question out for the points. */
export function testsFor(question?: FormQuestion): { is: FormTestKind; label: string }[] {
  const steps: { is: FormTestKind; label: string }[] = [{ is: "over", label: "is more than" }, { is: "under", label: "is less than" }, { is: "is", label: "is" }]
  if (!question) return steps
  if (isNumeric(question.kind)) return [...steps, ...GIVEN]
  if (question.kind === "tick") return [{ is: "answered", label: "is ticked" }, { is: "empty", label: "is not ticked" }]
  if (["yesno", "consent"].includes(question.kind)) return question.required ? IS.slice(0, 1) : [...IS.slice(0, 1), ...GIVEN]
  if (["choice", "dropdown", "picture"].includes(question.kind)) return [...IS, ...GIVEN]
  if (["text", "long", "email", "link", "phone"].includes(question.kind)) return [HAS, ...IS, ...GIVEN]
  return GIVEN
}

/** What a rule or a step looks at, by its id: its name, and what can be asked about it. Nothing when it is gone. */
export function aboutIn(content: FormContent, id: string): { name: string; tests: { is: FormTestKind; label: string }[]; values?: { value: string; label: string }[]; numeric: boolean } | undefined {
  if (id === "score") return { name: "the points", tests: testsFor(), numeric: true }
  const at = content.questions.findIndex((one) => one.id === id)
  if (at >= 0) return { name: `answer ${at + 1}`, tests: testsFor(content.questions[at]), values: valuesFor(content.questions[at]), numeric: isNumeric(content.questions[at].kind) }
  const variable = content.variables?.find((one) => one.id === id)
  if (variable) return { name: variable.name, tests: variable.kind === "number" ? testsFor() : [...IS, HAS, ...GIVEN.map((one) => (one.is === "empty" ? { ...one, label: "is empty" } : { ...one, label: "is not empty" }))], numeric: variable.kind === "number" }
  const name = id.startsWith(HIDDEN) && content.hidden.find((one) => one === id.slice(HIDDEN.length))
  return name ? { name, tests: [...IS, HAS, { is: "answered", label: "is in the link" }, { is: "empty", label: "is not in the link" }], numeric: false } : undefined
}

/** The answers a rule can ask for, when they are known. */
export function valuesFor(question?: FormQuestion): { value: string; label: string }[] | undefined {
  if (!question) return undefined
  if (question.kind === "yesno") return [{ value: "true", label: "Yes" }, { value: "false", label: "No" }]
  if (question.kind === "consent") return [{ value: "true", label: "I agree" }, { value: "false", label: "I don't agree" }]
  if (["choice", "dropdown", "picture"].includes(question.kind)) return [...(question.options ?? []).map((one) => ({ value: one.id, label: one.label })), ...(question.none ? [{ value: NONE, label: "None of these" }] : [])]
  return undefined
}

/** The name of a place in a form: "question 3" or the title of an ending. */
export function sayPlace(content: FormContent, id: string) {
  const place = content.questions.findIndex((one) => one.id === id)
  if (place >= 0) return `question ${place + 1}`
  const ending = content.endings.find((one) => one.id === id)
  return ending ? `the ending “${nameIn(ending.title, content)}”` : "nowhere"
}

/** Tests as words: "answer 1 is “A shop” and the points are more than 5". */
export function sayTests(content: FormContent, tests: FormTest[], match: FormRule["match"]) {
  return tests
    .map((test) => {
      const about = aboutIn(content, test.about)
      const how = about?.tests.find((one) => one.is === test.is)?.label ?? test.is
      const value = about?.values?.find((one) => one.value === test.value)?.label ?? test.value
      return `${about?.name ?? "something that is gone"} ${test.about === "score" ? how.replace(/^is/, "are") : how}${test.is === "answered" || test.is === "empty" ? "" : ` “${value}”`}`
    })
    .join(match === "any" ? " or " : " and ")
}

/** A rule as a sentence: "When answer 1 is “A shop”, go to question 4." */
export const sayRule = (content: FormContent, rule: FormRule) => `When ${sayTests(content, rule.tests, rule.match)}, go to ${sayPlace(content, rule.goTo)}.`

/** A step as a sentence: "When answer 2 is “Yes”, add 5 to the points." */
export function sayAct(content: FormContent, act: FormAct) {
  const name = act.about === "score" ? "the points" : (aboutIn(content, act.about)?.name ?? "something that is gone")
  const value = nameIn(act.value, content).replace(/^\[(.+)\]$/, "$1")
  const what = act.does === "tag" ? `give the tag “${act.value}”` : act.does === "add" ? `add ${value} to ${name}` : act.does === "take" ? `take ${value} from ${name}` : act.does === "times" ? `multiply ${name} by ${value}` : `set ${name} to ${value || "nothing"}`
  return act.tests.length ? `When ${sayTests(content, act.tests, act.match)}, ${what}.` : `${what[0].toUpperCase()}${what.slice(1)}.`
}

/* ---- A form in your product ---- */

/** "thanks" goes to the person who answered, "news" to you. */
export type FormMailKind = "thanks" | "news"
export type FormMail = {
  /** For "thanks" the id of the question with their address. For "news" addresses, with a comma between them. Empty takes the first question that asks for one, or the owner of the form. */
  to: string
  /** Where an answer to this email goes. */
  replyTo: string
  /** Both can hold "{{id}}" for an answer. Empty takes the usual words. */
  subject: string
  text: string
  /** What they wrote, in a list under the text. */
  answers: boolean
  button?: { label: string; link: string }
}
export type FormMails = Partial<Record<FormMailKind, FormMail>>

/** One email that went out. */
export type FormSentMail = {
  id: string
  formId: string
  kind: FormMailKind | "invite" | "test" | "auto"
  to: string
  subject: string
  at: string
  state: "sent" | "opened" | "failed"
  /** Why it did not arrive, in the words of the other side. */
  why?: string
  /** The answer it is about. */
  answerId?: string
  /** The automation that sent it. Its form may be empty then. */
  automationId?: string
}

export type FormSettings = {
  /** Turned off by hand. */
  closed: boolean
  /** The first day it takes answers, as yyyy-mm-dd. */
  opensAt?: string
  /** The last day it takes answers, as yyyy-mm-dd. */
  closesAt?: string
  /** It closes by itself after this many finished answers. */
  limit?: number
  /** What someone reads who comes too late. */
  closedText: string
  /** An email to you for each answer. */
  notify: boolean
  /** A copy of what they wrote, to the first email address in the answer. */
  copy: boolean
  /** Keeps what people wrote who did not finish. */
  partial: boolean
  /** What the two emails say, when they are not the usual ones. */
  mails?: FormMails
  /** People write this before they see the form. Only the owner reads it, and the server checks it. */
  password?: string
  /** One answer from each person: from each browser, or for each email address. */
  once?: "browser" | "email"
  /** How the link looks where someone shares it. */
  card?: FormCard
  /** One of your own web addresses, by its id. Without it the link is on ours. */
  address?: string
}
/** What a chat or a post shows for the link. An empty part comes from the form. */
export type FormCard = { title?: string; text?: string; picture?: string; /** Search engines may list it. */ listed?: boolean }
/** A link for one place, such as a newsletter, so you see where people come from. `key` goes in the link. */
export type FormSource = { id: string; name: string; key: string; /** Counted by the server. */ views: number; answers: number }
export type FormInvite = { id: string; email: string; sentAt: string; answered?: boolean }
/** One time something was sent to a connection. */
export type FormDelivery = { id: string; at: string; ok: boolean; /** What the other side said, such as "200 OK". */ said: string }
/** Where the answers of a form go too. `target` is a sheet, a channel or an address. */
export type FormConnection = { id: string; app: string; target: string; on: boolean; log: FormDelivery[] }

/** Answers to look at again and again: a filter with a name. */
export type FormView = { id: string; name: string; filter: FormFilter }
/** The columns of the answers, by id. A question that is in neither list is new, and shows at the end. */
export type FormColumns = { order: string[]; hide: string[] }
/** The page that others read. It shows sums, and what people wrote only when `texts` is on. */
export type FormReport = {
  on: boolean
  /** The end of its link. Long and by chance, so nobody guesses it. */
  slug: string
  title: string
  text: string
  /** Only the last so many days. */
  days?: number
  /** How many started and finished, and when. */
  numbers: boolean
  texts: boolean
  /** The ids of the questions that are left out. */
  hide: string[]
}

export type FormRecord = {
  id: string
  name: string
  spaceId: string
  createdAt: string
  updatedAt: string
  /** The end of its link. */
  slug: string
  /** What you are working on. */
  draft: FormContent
  /** What people see. Without it, the form is not out yet. */
  live?: FormContent
  publishedAt?: string
  settings: FormSettings
  invites: FormInvite[]
  /** Links for each place. */
  sources?: FormSource[]
  connections: FormConnection[]
  /** How often its page was opened. */
  views: number
  /** Finished answers. */
  answers: number
  saved?: FormView[]
  columns?: FormColumns
  report?: FormReport
}

export const START_SETTINGS: FormSettings = { closed: false, closedText: "This form is closed. Thank you for coming by.", notify: true, copy: false, partial: true }

/** `soon`: it is out, and its first day has not come. */
export type FormState = "draft" | "soon" | "live" | "closed"

/** Whether people can answer it. `today` is yyyy-mm-dd, on the calendar of the form's owner. */
export function stateOf(form: Pick<FormRecord, "live" | "settings" | "answers">, today: string): FormState {
  if (!form.live) return "draft"
  const { closed, opensAt, closesAt, limit } = form.settings
  if (closed || (closesAt && today > closesAt) || (limit && form.answers >= limit)) return "closed"
  return opensAt && today < opensAt ? "soon" : "live"
}

/** There are changes that people don't see yet. */
export const isChanged = (form: FormRecord) => !!form.live && JSON.stringify(form.live) !== JSON.stringify(form.draft)

/** A name as the end of a link: "Spring class!" to "spring-class". */
export const slugOf = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)

/** A link for a new form that no other form has. */
export const freeSlug = (name: string, taken: string[]) => {
  const base = slugOf(name) || "form"
  let slug = base
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`
  return slug
}

export const START_THEME: FormTheme = { id: "plum", name: "Plum", font: "system", page: "#ffffff", ink: "#2f2631", answer: "#8a3fa8", button: "#2f2631", corners: "soft", align: "start", size: "medium" }

/** A form with nothing in it. */
export const emptyContent = (): FormContent => ({ welcome: null, questions: [], endings: [{ id: makeId("e"), title: "Thank you", text: "Your answer is in." }], theme: START_THEME, hidden: [], progress: true, numbers: true, language: "en" })

/* ---- Making and changing ---- */

const option = (label: string): FormOption => ({ id: makeId("o"), label })

const STARTS: Partial<Record<FormKind, () => Partial<FormQuestion>>> = {
  choice: () => ({ options: [option("First choice"), option("Second choice")] }),
  dropdown: () => ({ options: [option("First choice"), option("Second choice")] }),
  picture: () => ({ options: [{ ...option("First picture"), picture: "art:hills" }, { ...option("Second picture"), picture: "art:waves" }] }),
  rank: () => ({ options: [option("First thing"), option("Second thing"), option("Third thing")] }),
  grid: () => ({ options: [option("Not at all"), option("A little"), option("A lot")], rows: [{ id: makeId("r"), label: "First line" }, { id: makeId("r"), label: "Second line" }] }),
  rating: () => ({ max: 5 }),
  scale: () => ({ min: 0, max: 10, low: "Not likely", high: "Very likely" }),
  slider: () => ({ min: 0, max: 100, step: 5 }),
  tick: () => ({ label: "Yes, that is right" }),
  payment: () => ({ price: 1000, currency: "USD" }),
  booking: () => ({ times: { minutes: 30, days: [1, 2, 3, 4, 5], from: "09:00", to: "17:00", zone: zoneHere() } }),
  voice: () => ({ max: 120 }),
  video: () => ({ max: 60 }),
  contact: () => ({ parts: ["first", "last", "email"] }),
  address: () => ({ parts: ["street", "city", "postcode", "country"] }),
}

export const makeQuestion = (kind: FormKind, title = ""): FormQuestion => ({ id: makeId("q"), kind, title, ...STARTS[kind]?.() })

/** Changes the kind, and keeps what still fits. */
export function changeKind(question: FormQuestion, kind: FormKind): FormQuestion {
  const { id, title, text, required, button, next, options, joined, right, explain, acts } = question
  const start = STARTS[kind]?.() ?? {}
  const kept = hasOptions(kind) && options?.length ? { options: kind === "picture" ? options.map((one, n) => ({ ...one, picture: one.picture ?? (n % 2 ? "art:waves" : "art:hills") })) : options } : {}
  const now: FormQuestion = { id, kind, title, text, button, next, joined, required: isSilent(kind) ? undefined : required, ...start, ...kept }
  /* The same choices have the same right one. */
  if (right && canBeRight(kind) && (kept.options ? kept.options === options || kind === "picture" : kind === question.kind)) Object.assign(now, { right, explain })
  /* A step stays when what it looks at can still be said. */
  const [before, values] = [valuesFor(question), valuesFor(now)]
  const steps = acts?.filter((act) => (isNumeric(kind) || !act.value.includes(`{{${id}}}`)) && act.tests.every((test) => test.about !== id || (testsFor(now).some((one) => one.is === test.is) && (!test.value || (values ? values.some((one) => one.value === test.value) : !before)))))
  if (steps?.length) now.acts = steps
  return now
}

/** Makes a number of a variable, or a text. Steps that make no sense for it any more go. */
export function changeVariable(content: FormContent, id: string, kind: FormVariable["kind"]): FormContent {
  const fits = (act: FormAct) => act.about !== id || act.does === "tag" || (act.does === "set" && (kind === "text" || readNumber(act.value) !== undefined || /^\{\{[^{}]+\}\}$/.test(act.value.trim())))
  return {
    ...content,
    variables: content.variables?.map((one) => (one.id === id ? { ...one, kind, start: kind === "number" ? "0" : "" } : one)),
    questions: content.questions.map((one) => (one.acts?.every(fits) ?? true ? one : { ...one, acts: one.acts!.filter(fits) })),
  }
}

export const copyOfQuestion = (question: FormQuestion): FormQuestion => ({ ...structuredClone(question), id: makeId("q"), rules: undefined, acts: undefined, next: undefined })

/** Takes a question, an ending, a variable or a value from the link ("hidden:" and its name) out, with every rule and step that needs it and every place that says it. */
export function without(content: FormContent, id: string): FormContent {
  const hidden = id.startsWith(HIDDEN) ? id.slice(HIDDEN.length) : undefined
  const said = `{{${hidden ?? id}}}`
  const quiet = <Part extends { title: string; text?: string }>(part: Part): Part => ({ ...part, title: part.title.replaceAll(said, ""), text: part.text?.replaceAll(said, "") })
  const needs = (tests: FormTest[]) => tests.some((test) => test.about === id)
  const clean = (question: FormQuestion): FormQuestion => ({
    ...quiet(question),
    next: question.next === id ? undefined : question.next,
    rules: question.rules?.filter((rule) => rule.goTo !== id && !needs(rule.tests)),
    ...(question.acts && { acts: question.acts.filter((act) => act.about !== id && !act.value.includes(said) && !needs(act.tests)) }),
    ...(question.options?.some((one) => one.leads === id) && { options: question.options.map((one) => (one.leads === id ? { ...one, leads: undefined } : one)) }),
  })
  return {
    ...content,
    questions: content.questions.filter((one) => one.id !== id).map(clean),
    welcome: content.welcome && quiet(content.welcome),
    endings: (content.endings.length > 1 ? content.endings.filter((one) => one.id !== id) : content.endings).map(quiet),
    ...(content.variables && { variables: content.variables.filter((one) => one.id !== id) }),
    hidden: hidden === undefined ? content.hidden : content.hidden.filter((one) => one !== hidden),
  }
}

export type FormIssue = { id: string; text: string }

/** What has to be put right before a form can go out. */
export function issuesIn(content: FormContent): FormIssue[] {
  const issues: FormIssue[] = []
  if (!content.questions.length) issues.push({ id: "", text: "Add a question first." })
  content.questions.forEach((question, at) => {
    const add = (text: string) => issues.push({ id: question.id, text: `Question ${at + 1} ${text}` })
    if (!question.title.trim()) add("has no words.")
    if (hasOptions(question.kind) && !question.options?.length) add("has nothing to pick from.")
    else if (question.options?.some((one) => !one.label.trim())) add("has a choice with no words.")
    if (question.kind === "grid" && !question.rows?.length) add("has no lines.")
    if ((question.kind === "contact" || question.kind === "address") && !question.parts?.length) add("asks for nothing. Turn a field on.")
    if (question.min !== undefined && question.max !== undefined && question.min > question.max) add("has a lowest number above the highest.")
    if (question.kind === "slider" && (question.min ?? 0) >= (question.max ?? 100)) add("has a slider with nowhere to go.")
    if (question.many && question.least && question.least > Math.min(question.most ?? Infinity, (question.options?.length ?? 0) + (question.other ? 1 : 0))) add("asks for more choices than anyone can pick.")
    if (question.kind === "tick" && !question.label?.trim()) add("has no words beside its box.")
    if (question.kind === "payment" && !((question.price ?? 0) > 0)) add("has no price.")
    if (question.kind === "booking" && !(question.times && timesFrom({ ...question.times, zone: "UTC" }, "2024-01-01", 7, new Date(0)).length)) add("has no times to book.")
    if (question.after && question.before && question.after !== "today" && question.before !== "today" && question.after > question.before) add("has a first day after the last day.")
    const goes = [...(question.rules ?? []).map((rule) => rule.goTo), ...(question.next ? [question.next] : [])]
    for (const goTo of goes) {
      const place = content.questions.findIndex((one) => one.id === goTo)
      if (place < 0 && !content.endings.some((one) => one.id === goTo)) add("has a jump that leads nowhere.")
      else if (place >= 0 && place <= at) add("jumps back. A jump can only go forward.")
    }
    for (const test of [...(question.rules ?? []), ...(question.acts ?? [])].flatMap((one) => one.tests)) {
      const place = content.questions.findIndex((one) => one.id === test.about)
      if (place > at) add("has a rule about a question that comes later.")
      else if (test.is !== "answered" && test.is !== "empty") {
        const about = aboutIn(content, test.about)
        if (!test.value.trim()) add("has a rule that is not finished.")
        else if (!about?.tests.some((one) => one.is === test.is) || (about.values && !about.values.some((one) => one.value === test.value))) add("has a rule about an answer that nobody can give any more.")
      } else if (!aboutIn(content, test.about)) add("has a rule about something that is gone.")
    }
    if (content.quiz?.by === "right" && question.right?.length && canBeRight(question.kind)) {
      if (!rightOf(question).length) add("lost its right answer. Pick it again under Logic.")
      else if (question.kind === "number" && question.right.some((one) => readNumber(one) === undefined)) add("has a right answer that is not a number.")
    }
    for (const act of question.acts ?? []) {
      const id = /^\{\{([^{}]+)\}\}$/.exec(act.value.trim())?.[1]
      const target = act.about === "score" ? "number" : content.variables?.find((one) => one.id === act.about)?.kind
      if (act.does === "tag" ? !act.value.trim() : target === "number" && !id && (!act.value.trim() || readNumber(act.value) === undefined)) add("has a step that is not finished.")
      else if (target === "text" && act.does !== "set" && act.does !== "tag") add("has a step that counts with a text.")
      else if (act.does !== "tag" && (!target || (id && !aboutIn(content, id) && !content.hidden.includes(id)))) add("has a step about something that is gone.")
      else if (id && content.questions.findIndex((one) => one.id === id) > at) add("has a step about a question that comes later.")
    }
  })
  if (content.quiz?.by === "right" && content.questions.length && !content.questions.some((one) => one.right?.length && canBeRight(one.kind))) issues.push({ id: "", text: "The quiz has no right answers yet." })
  if (content.quiz?.by === "picks" && content.questions.length && !content.questions.some((one) => one.options?.some((option) => content.endings.some((ending) => ending.id === option.leads)))) issues.push({ id: "", text: "No choice of the quiz leads to an ending yet." })
  if (content.variables?.some((one) => !one.name.trim())) issues.push({ id: "", text: "A variable has no name." })
  const names = (content.variables ?? []).map((one) => one.name.trim().toLowerCase()).filter(Boolean)
  if (new Set(names).size < names.length) issues.push({ id: "", text: "Two variables have the same name." })
  if (names.some((one) => one === "points" || content.hidden.includes(one))) issues.push({ id: "", text: "A variable has a name that is taken." })
  content.endings.forEach((ending) => {
    if (!ending.title.trim()) issues.push({ id: ending.id, text: "An ending has no words." })
  })
  return issues
}

/**
 * Reads questions from a text someone pastes. A line is a question, and lines
 * under it that start with "-", "*" or a letter and ")" are its choices. A star
 * at the end of the question makes it required.
 */
export function readQuestions(text: string): FormQuestion[] {
  const questions: FormQuestion[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const choice = /^(?:[-*•]|\(?[a-zA-Z][).])\s+(.+)$/.exec(line)
    const last = questions.at(-1)
    if (choice && last) {
      last.kind = "choice"
      last.options = [...(last.options ?? []), option(choice[1])]
      continue
    }
    const words = line.replace(/^(?:\d+[).:]|Q\d*[).:])\s*/i, "")
    const required = /\*$/.test(words)
    const title = words.replace(/\s*\*$/, "")
    if (!title) continue
    questions.push({ ...makeQuestion(guessKind(title), title), ...(required && { required }) })
  }
  return questions
}

function guessKind(title: string): FormKind {
  if (/\be-?mail\b/i.test(title)) return "email"
  if (/\b(phone|mobile|telephone)\b/i.test(title)) return "phone"
  if (/\b(website|link|url)\b/i.test(title)) return "link"
  if (/\b(what|which|pick a) (date|day)\b|\bdate of\b/i.test(title)) return "date"
  if (/\bhow many\b/i.test(title)) return "number"
  if (/\bhow likely\b/i.test(title)) return "scale"
  if (/\b(sign here|signature)\b/i.test(title)) return "signature"
  if (/\brate\b/i.test(title)) return "rating"
  if (/^(do|does|did|are|is|was|were|have|has|can|will|would) /i.test(title)) return "yesno"
  if (/\b(why|tell us|describe|anything else|what could)\b/i.test(title)) return "long"
  return "text"
}

/* ---- Colours ---- */

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
const light = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const isHex = (text: string) => /^#[0-9a-f]{6}$/i.test(text)

/** How far apart two colours are, from 1 to 21. Text needs 4.5. */
export function contrast(a: string, b: string) {
  if (!isHex(a) || !isHex(b)) return 1
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

/** White or near black, the one that reads better on a colour. */
export const inkOn = (color: string) => (contrast("#ffffff", color) >= contrast("#17121a", color) ? "#ffffff" : "#17121a")

/** The colours of a theme that are hard to read. */
export function hardToRead(theme: FormTheme) {
  const wrong: string[] = []
  if (contrast(theme.ink, theme.page) < 4.5) wrong.push("The questions are hard to read on this background.")
  if (contrast(theme.answer, theme.page) < 4.5) wrong.push("The answers are hard to read on this background.")
  if (contrast(theme.button, theme.page) < 1.5) wrong.push("The button is hard to find on this background.")
  return wrong
}

/* ---- Answers ---- */

export type FormBar = { id: string; label: string; count: number; /** Of the people who answered. */ share: number }
export type FormSummary = { answered: number; bars?: FormBar[]; average?: number; /** All that was paid. */ total?: string; /** Rows of a grid. */ rows?: { label: string; bars: FormBar[] }[]; texts?: { id: string; text: string; at: string }[] }

/** What everyone said to one question. Answers from when it was another kind of question are left out. */
export function summarize(question: FormQuestion, answers: FormAnswer[]): FormSummary {
  const given = answers.filter((answer) => fits(question, answer.values[question.id]) && !isEmpty(answer.values[question.id]))
  const answered = given.length
  const bar = (id: string, label: string, count: number): FormBar => ({ id, label, count, share: answered ? count / answered : 0 })
  const { kind } = question
  if (kind === "yesno" || kind === "consent") {
    const yes = given.filter((answer) => answer.values[question.id] === true).length
    return { answered, bars: [bar("yes", "Yes", yes), bar("no", "No", answered - yes)] }
  }
  if (kind === "rating" || kind === "scale") {
    const numbers = given.map((answer) => Number(answer.values[question.id]))
    const from = kind === "rating" ? 1 : (question.min ?? 0)
    const steps = Array.from({ length: (question.max ?? 10) - from + 1 }, (_, n) => from + n)
    return { answered, average: answered ? numbers.reduce((sum, n) => sum + n, 0) / answered : 0, bars: steps.map((n) => bar(String(n), String(n), numbers.filter((one) => one === n).length)) }
  }
  if (kind === "slider") {
    const numbers = given.map((answer) => Number(answer.values[question.id]))
    const [from, to] = [question.min ?? 0, question.max ?? 100]
    const wide = Math.max(1, Math.ceil((to - from) / 5))
    const parts = Array.from({ length: Math.ceil((to - from) / wide) || 1 }, (_, n) => [from + n * wide, Math.min(to, from + (n + 1) * wide)])
    return {
      answered,
      average: answered ? numbers.reduce((sum, n) => sum + n, 0) / answered : 0,
      /* The last part holds its end too. */
      bars: parts.map(([low, high], n) => bar(rangeId(low, high, n === parts.length - 1), `${sayUnit(question, low)} to ${sayUnit(question, high)}`, numbers.filter((one) => one >= low && (one < high || (n === parts.length - 1 && one <= high))).length)),
    }
  }
  if (kind === "tick") return { answered }
  if (kind === "rank") {
    /* The place each thing got on average. A lower number is a better place. */
    const places = (question.options ?? []).map((one) => {
      const all = given.map((answer) => (answer.values[question.id] as string[]).indexOf(one.id) + 1).filter((place) => place > 0)
      const mean = all.length ? all.reduce((sum, n) => sum + n, 0) / all.length : 0
      const most = question.options?.length ?? 1
      return { id: one.id, label: one.label, count: Math.round(mean * 10) / 10, share: mean ? (most - mean + 1) / most : 0 }
    })
    return { answered, bars: places.sort((a, b) => (a.count || 99) - (b.count || 99)) }
  }
  if (isPick(kind)) {
    const picked = given.flatMap((answer) => answer.values[question.id] as string[])
    const others = picked.filter((id) => id.startsWith(OTHER)).length
    return { answered, bars: [...(question.options ?? []).map((one) => bar(one.id, one.label, picked.filter((id) => id === one.id).length)), ...(question.other ? [bar(OTHER, "Something else", others)] : []), ...(question.none ? [bar(NONE, "None of these", picked.filter((id) => id === NONE).length)] : [])] }
  }
  if (kind === "grid") {
    return {
      answered,
      rows: (question.rows ?? []).map((row) => {
        const picked = given.map((answer) => (answer.values[question.id] as Record<string, string>)[row.id])
        return { label: row.label, bars: (question.options ?? []).map((one) => bar(one.id, one.label, picked.filter((id) => id === one.id).length)) }
      }),
    }
  }
  const numbers = kind === "number" ? given.map((answer) => Number(answer.values[question.id])).filter(Number.isFinite) : []
  const paid = kind === "payment" ? given.map((answer) => answer.values[question.id] as Record<string, string>) : []
  return {
    answered,
    /* One price has one currency. When it was changed on the way, a sum would be wrong. */
    ...(paid.length && paid.every((one) => one.currency === paid[0].currency) && { total: sayMoney(paid.reduce((sum, one) => sum + (Number(one.amount) || 0), 0), paid[0].currency) }),
    ...(numbers.length && { average: numbers.reduce((sum, n) => sum + n, 0) / numbers.length }),
    texts: given.map((answer) => ({ id: answer.id, text: sayValue(question, answer.values[question.id]), at: answer.finishedAt ?? answer.startedAt })),
  }
}

const rangeId = (low: number, high: number, last: boolean) => `${low}..${high}${last ? "=" : ""}`

/** How many people met each question and went no further. */
export function dropOff(content: FormContent, answers: FormAnswer[]) {
  const ways = answers.map((answer) => {
    const { ids } = wayThrough(content, answer.values, answer.hidden)
    /* Someone who stopped on a page has seen all of it. */
    const last = answer.finishedAt ? -1 : ids.indexOf(pagesOf(content, ids).find((page) => page.includes(answer.lastId ?? ""))?.at(-1) ?? "")
    return { ids: answer.finishedAt ? ids : ids.slice(0, last + 1), stopped: answer.finishedAt ? "" : answer.lastId }
  })
  return content.questions.map((question) => {
    const seen = ways.filter((way) => way.ids.includes(question.id)).length
    const left = ways.filter((way) => way.stopped === question.id).length
    return { question, seen, left, share: seen ? left / seen : 0 }
  })
}

export type FormFilter = {
  /** The last so many days. */
  days?: number
  /** Only finished ones, or only the ones that stopped on the way. */
  state?: "finished" | "stopped"
  starred?: boolean
  tag?: string
  /** What someone picked or gave for one question. */
  said?: { about: string; id: string }
  /** Words that are anywhere in the answer. */
  words?: string
  /** Only these answers, such as the ones about one topic. */
  ids?: string[]
}

/** The answers that fit every part of the filter. */
export function filterAnswers(content: FormContent, answers: FormAnswer[], filter: FormFilter, now = Date.now()) {
  const words = (filter.words ?? "").toLowerCase().split(/\s+/).filter(Boolean)
  const from = filter.days ? now - filter.days * 86_400_000 : 0
  const { said } = filter
  const asked = content.questions.find((question) => question.id === said?.about)
  const ids = filter.ids && new Set(filter.ids)
  return answers.filter((answer) => {
    if (ids && !ids.has(answer.id)) return false
    if (from && Date.parse(answer.startedAt) < from) return false
    if (filter.state && (filter.state === "finished") !== !!answer.finishedAt) return false
    if (filter.starred && !answer.starred) return false
    if (filter.tag && !answer.tags?.includes(filter.tag)) return false
    if (said && !(asked && saysBar(answer.values[said.about], said.id))) return false
    if (!words.length) return true
    const text = [...content.questions.map((question) => sayValue(question, answer.values[question.id])), ...Object.values(answer.hidden), ...(answer.tags ?? [])].join(" ").toLowerCase()
    return words.every((word) => text.includes(word))
  })
}

/** Whether a value is counted in the bar with this id, the way `summarize` counts. */
function saysBar(value: FormValue | undefined, id: string) {
  if (value === undefined) return false
  if (typeof value === "boolean") return value === (id === "yes")
  if (typeof value === "number") {
    const range = /^(-?[\d.]+)\.\.(-?[\d.]+)(=?)$/.exec(id)
    return range ? value >= Number(range[1]) && (value < Number(range[2]) || (!!range[3] && value <= Number(range[2]))) : String(value) === id
  }
  return Array.isArray(value) && value.some((one) => typeof one === "string" && (one === id || (id === OTHER && one.startsWith(OTHER))))
}

/** Finished answers for each day, the oldest first, up to today. A day without any is 0. */
export function perDay(answers: FormAnswer[], days: number, now = new Date()) {
  const key = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  const counts = new Map<string, number>()
  for (const { finishedAt } of answers) if (finishedAt) counts.set(key(new Date(finishedAt)), (counts.get(key(new Date(finishedAt))) ?? 0) + 1)
  return Array.from({ length: days }, (_, n) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - n))
    return { date, count: counts.get(key(date)) ?? 0 }
  })
}

/** How long most people took, in seconds: the middle one, so one tab left open overnight changes nothing. */
export function usualTime(answers: FormAnswer[]) {
  const times = answers.flatMap(({ startedAt, finishedAt }) => (finishedAt ? [(Date.parse(finishedAt) - Date.parse(startedAt)) / 1000] : [])).sort((a, b) => a - b)
  if (!times.length) return undefined
  const half = Math.floor(times.length / 2)
  return times.length % 2 ? times[half] : (times[half - 1] + times[half]) / 2
}

/* ---- Colours and addresses, which several of the other files need ---- */

/** A colour with a share of another in it, from 0 to 1. */
export const mixed = (hex: string, to: string, share: number) => `#${[1, 3, 5].map((at) => Math.round(parseInt(hex.slice(at, at + 2), 16) * (1 - share) + parseInt(to.slice(at, at + 2), 16) * share).toString(16).padStart(2, "0")).join("")}`
/** The nearest shade of a colour that reads well on another. */
export function readableOn(color: string, page: string, least = 4.5) {
  if (!isHex(color) || !isHex(page) || contrast(color, page) >= least) return color
  /* Whichever end is further from the page. */
  const end = inkOn(page) === "#ffffff" ? "#ffffff" : "#000000"
  for (let share = 0.05; share < 1; share += 0.05) if (contrast(mixed(color, end, share), page) >= least) return mixed(color, end, share)
  return end
}

const ADDRESS = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/
export const isAddress = (text: string) => ADDRESS.test(text)

/** The questions that ask for an email address. */
export const mailQuestions = ({ questions }: FormContent) => questions.filter((one) => one.kind === "email" || (one.kind === "contact" && one.parts?.includes("email")))

const addressIn = (question: FormQuestion | undefined, value: FormValue | undefined) => {
  const text = question?.kind === "contact" ? (typeof value === "object" && !Array.isArray(value) ? value.email : "") : value
  return typeof text === "string" && isAddress(text.trim()) ? text.trim() : undefined
}

/** The address someone gave: from this question, or from the first that has one. */
export function addressOf(content: FormContent, values: FormValues, from = "") {
  const asked = mailQuestions(content)
  /* A question that is gone, or asks for something else now, leaves it to the first again. */
  const picked = asked.find((one) => one.id === from)
  if (picked) return addressIn(picked, values[from])
  for (const one of asked) {
    const found = addressIn(one, values[one.id])
    if (found) return found
  }
}

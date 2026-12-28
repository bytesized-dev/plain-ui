import { addressOf, isAddress, type FormAnswer, type FormContent, type FormRecord, type FormSentMail, type FormValues } from "@/lib/form-model"

/* The people behind the answers: how one is made from an answer or a file, and what happened between you. Your server uses the same functions as the pages. */

/** One thing you keep about people besides the usual, such as "Birthday". */
export type FormContactField = { id: string; name: string; kind: "text" | "number" | "date" }
export type FormContactGroup = { id: string; name: string }
export type FormContact = {
  id: string
  /** One person for each address, in small letters. */
  email: string
  /** Addresses they had before, so what they answered then is still theirs. */
  before?: string[]
  name: string
  phone: string
  company: string
  groups: string[]
  /** Your own fields, by id. */
  fields: Record<string, string>
  note: string
  addedAt: string
  /** The last time they finished a form. */
  lastAt?: string
  /** How they came in: they answered a form, came from a file, or you wrote them down. */
  from: "form" | "file" | "hand"
  /** They asked for no more emails. Forms are not sent to them. */
  quiet?: boolean
}
/** Something that happened between you and one person. */
export type FormContactEvent = {
  id: string
  at: string
  kind: "answer" | "started" | "invite" | "mail"
  formId: string
  /** The automation that sent an email. */
  automationId?: string
  /** The answer it is about. */
  answerId?: string
  /** What the email said on its first line. */
  subject?: string
  /** The email did not arrive, and why. */
  failed?: string
}

/** The parts of a person that a file or an answer can bring. */
export const CONTACT_FIELDS = [
  { id: "email", name: "Email" },
  { id: "name", name: "Name" },
  { id: "phone", name: "Phone" },
  { id: "company", name: "Company" },
] as const
export type FormPerson = Pick<FormContact, "email" | "name" | "phone" | "company"> & { fields: Record<string, string> }

export const emptyContact = (): Omit<FormContact, "id" | "addedAt"> => ({ email: "", name: "", phone: "", company: "", groups: [], fields: {}, note: "", from: "hand" })

/** Who wrote an answer, or nothing when they gave no email address. */
export function personIn(content: FormContent, values: FormValues): FormPerson | undefined {
  const email = addressOf(content, values)?.toLowerCase()
  if (!email) return
  const contacts = content.questions.flatMap((one) => {
    const value = values[one.id]
    return one.kind === "contact" && value && typeof value === "object" && !Array.isArray(value) ? [value as Record<string, string>] : []
  })
  /* One with another address is about someone else, such as a friend they bring. */
  const contact = contacts.find((one) => one.email?.trim().toLowerCase() === email) ?? contacts.find((one) => !one.email)
  const phone = content.questions.find((one) => one.kind === "phone" && typeof values[one.id] === "string")
  return {
    email,
    name: [contact?.first, contact?.last].filter(Boolean).join(" ").trim(),
    phone: contact?.phone || (phone ? String(values[phone.id]) : ""),
    company: contact?.company ?? "",
    fields: {},
  }
}

/** Whether an address is theirs, now or before. */
export const hasAddress = ({ email, before }: Pick<FormContact, "email" | "before">, address?: string) => !!address && [email, ...(before ?? [])].includes(address.toLowerCase())

/** A person as they are after someone changed them. The old address is kept beside the new one. */
export const changePerson = (old: FormContact, next: FormContact): FormContact => ({ ...next, lastAt: old.lastAt, before: old.email === next.email ? old.before : [...new Set([...(old.before ?? []), old.email])].filter((one) => one !== next.email) })

/** Everything between you and one person, the newest first. */
export function eventsOf(person: Pick<FormContact, "email" | "before">, { forms, answers, mails }: { forms: FormRecord[]; answers: FormAnswer[]; mails: FormSentMail[] }): FormContactEvent[] {
  const isTheirs = (address?: string) => hasAddress(person, address)
  const said = answers.flatMap((one): FormContactEvent[] => {
    const content = forms.find((form) => form.id === one.formId)
    if (one.spam || !content || !isTheirs(addressOf(content.live ?? content.draft, one.values))) return []
    return [{ id: one.id, at: one.finishedAt ?? one.startedAt, kind: one.finishedAt ? "answer" : "started", formId: one.formId, answerId: one.id }]
  })
  const invited = forms.flatMap((form) => form.invites.filter((one) => isTheirs(one.email)).map((one): FormContactEvent => ({ id: one.id, at: one.sentAt, kind: "invite", formId: form.id })))
  /* An invite is in the list of its form already, and your own emails are not theirs. */
  const sent = mails.filter((one) => isTheirs(one.to) && (one.kind === "auto" ? !!one.automationId : one.kind === "thanks" && forms.some((form) => form.id === one.formId)))
  return [...said, ...invited, ...sent.map((one): FormContactEvent => ({ id: one.id, at: one.at, kind: "mail", formId: one.formId, automationId: one.automationId, subject: one.subject, ...(one.state === "failed" && { failed: one.why ?? "It did not arrive." }) }))].sort((a, b) => b.at.localeCompare(a.at))
}

/** Brings what is new to a person. What is there already stays, unless `over` says the new one wins. An empty part never replaces a full one. */
export function mergePerson(contact: FormContact, person: FormPerson, over = false): FormContact {
  const pick = (old: string, next: string) => (next && (over || !old) ? next : old)
  return {
    ...contact,
    name: pick(contact.name, person.name),
    phone: pick(contact.phone, person.phone),
    company: pick(contact.company, person.company),
    fields: { ...contact.fields, ...Object.fromEntries(Object.entries(person.fields).map(([id, value]) => [id, pick(contact.fields[id] ?? "", value)])) },
  }
}

/** Reads a file of rows, split by commas, semicolons or tabs. A part in quotes can hold any of them, and a line break. */
export function readRows(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "")
  /* The sign that splits the first line the most splits them all. */
  const first = source.replace(/"[^"]*"/g, "").replace(/^(\s*\n)+/, "").split(/\r?\n/, 1)[0]
  const sign = ["\t", ";", ","].map((one) => ({ one, n: first.split(one).length })).sort((a, b) => b.n - a.n)[0].one
  const rows: string[][] = []
  let row: string[] = []
  let part = ""
  let quoted = false
  for (let at = 0; at < source.length; at++) {
    const letter = source[at]
    if (quoted) {
      if (letter !== '"') part += letter
      else if (source[at + 1] === '"') part += source[++at]
      else quoted = false
    } else if (letter === '"' && !part.trim()) {
      part = ""
      quoted = true
    } else if (letter === sign) {
      row.push(part.trim())
      part = ""
    } else if (letter === "\n") {
      row.push(part.trim())
      rows.push(row)
      row = []
      part = ""
    } else part += letter
  }
  if (part.trim() || row.length) rows.push([...row, part.trim()])
  return rows.filter((one) => one.some(Boolean))
}

const NAMES: Record<string, RegExp> = {
  email: /^(e-?mail|email address|address|mail|correo|courriel)$/i,
  name: /^(name|full name|nombre|nom)$/i,
  phone: /^(phone|phone number|mobile|telephone|tel)$/i,
  company: /^(company|organi[sz]ation|business|firm)$/i,
}
/** What each column of a file most likely is. "" leaves it out. No two columns are the same thing. */
export function guessColumns(rows: string[][], fields: FormContactField[] = []): string[] {
  const [heads = [], ...rest] = rows
  const taken = new Set<string>()
  const guess = (id: string | undefined) => (id && !taken.has(id) ? (taken.add(id), id) : "")
  const found = heads.map((head) => guess(Object.keys(NAMES).find((id) => NAMES[id].test(head)) ?? fields.find((field) => field.name.toLowerCase() === head.toLowerCase())?.id))
  /* A file with other names still has a column full of addresses. */
  if (!taken.has("email")) {
    const at = heads.findIndex((head, n) => !found[n] && (isAddress(head) || rest.slice(0, 5).some((row) => isAddress(row[n] ?? ""))))
    if (at >= 0) found[at] = guess("email")
  }
  return found
}

/** What a file brings, once every column has its place. Rows without an address are left out and counted. An address that comes twice is one person, and the last row wins. */
export function readPeople(rows: string[][], columns: string[], hasHeads = true): { people: FormPerson[]; bad: { row: number; text: string }[]; twice: number } {
  const people = new Map<string, FormPerson>()
  const bad: { row: number; text: string }[] = []
  let twice = 0
  rows.slice(hasHeads ? 1 : 0).forEach((row, n) => {
    const get = (id: string) => row[columns.indexOf(id)]?.trim() ?? ""
    const email = columns.includes("email") ? get("email").toLowerCase() : ""
    if (!isAddress(email)) return void bad.push({ row: n + (hasHeads ? 2 : 1), text: email || row.filter(Boolean).join(", ") })
    const fields = Object.fromEntries(columns.flatMap((id, at) => (id && !CONTACT_FIELDS.some((one) => one.id === id) && row[at]?.trim() ? [[id, row[at].trim()]] : [])))
    const before = people.get(email)
    if (before) twice++
    people.set(email, { email, name: get("name") || before?.name || "", phone: get("phone") || before?.phone || "", company: get("company") || before?.company || "", fields: { ...before?.fields, ...fields } })
  })
  return { people: [...people.values()], bad, twice }
}

export type FormContactOrder = "last" | "added" | "name"
/** What a list calls someone. */
export const callName = ({ name, email }: Pick<FormContact, "name" | "email">) => name || email
/** The people who fit the words and the group, in the order you ask for. */
export function findContacts(contacts: FormContact[], { text = "", group, order = "added" }: { text?: string; group?: string; order?: FormContactOrder } = {}) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  const found = contacts.filter((one) => {
    if (group && !one.groups.includes(group)) return false
    const all = `${one.name} ${one.email} ${one.company} ${one.phone} ${Object.values(one.fields).join(" ")}`.toLowerCase()
    return words.every((word) => all.includes(word))
  })
  return found.sort((a, b) => (order === "name" ? callName(a).localeCompare(callName(b)) : order === "last" ? (b.lastAt ?? "").localeCompare(a.lastAt ?? "") : b.addedAt.localeCompare(a.addedAt)))
}

/** The people as a file. A part that a spreadsheet would run as a formula is made plain text. */
export function contactsFile(contacts: FormContact[], groups: FormContactGroup[], fields: FormContactField[]) {
  const cell = (text: string) => {
    const safe = /^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d\s().-]+$/.test(text) ? `'${text}` : text
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }
  const heads = [...CONTACT_FIELDS.map((one) => one.name), "Groups", ...fields.map((one) => one.name), "Added"]
  const lines = contacts.map((one) => [...CONTACT_FIELDS.map(({ id }) => one[id]), one.groups.map((id) => groups.find((group) => group.id === id)?.name).filter(Boolean).join("; "), ...fields.map((field) => one.fields[field.id] ?? ""), one.addedAt.slice(0, 10)])
  return [heads, ...lines].map((line) => line.map(cell).join(",")).join("\n")
}

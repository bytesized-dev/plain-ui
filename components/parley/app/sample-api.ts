import { localDay, newId } from "@/lib/block-utils"
import { reportOf } from "@/lib/form-answers"
import { answeredSince, automationIssues, goOn, startRun, startsWith, whoStopped, type FormAutomation, type FormAutomationDoing, type FormRun } from "@/lib/form-automation"
import { changePerson, eventsOf, hasAddress, mergePerson, personIn, type FormContact } from "@/lib/form-contacts"
import { daysLeft, latestOf, pulseOf } from "@/lib/form-home"
import { mailOf, type FormReadyMail } from "@/lib/form-mail"
import { wordsFor } from "@/lib/form-words"
import { addressOf, emptyContent, freeSlug, issuesIn, problemWith, readQuestions, stateOf, timesFrom, wayThrough, type FormAnswer, type FormMailKind, type FormRecord, type FormSentMail } from "@/lib/form-model"
import type { FormComment, FormVersion } from "@/lib/form-review"
import { countLanding, countLandings, landingIssues, landingLive, landingTitle, type FormLanding } from "@/lib/form-landing"
import { inLanguage, languagesOf } from "@/lib/form-translate"
import { countAnswers, type FormAddress } from "@/lib/form-share"
import { afterCycle, doingsIn, heldBack, mayOf, switchPlan, type FormDoing, type FormDoingKind } from "@/lib/form-team"
import { hasOwn, keepSignUp, LINK_OPENS, nameOf, takesCode, wait } from "@/lib/sample-store"
import type { ParleyAccount, ParleyApi, ParleyBinnedForm, ParleyContacts, ParleyData, ParleySending } from "@/components/parley/app/api"
import type { ParleyReceipt } from "@/components/parley/blocks/form-payment"
import type { ParleyCycle, ParleyPlan } from "@/components/parley/blocks/plans"
import { PLAN_LIMITS, PLANS } from "@/components/parley/app/options"
import { sampleAutomations } from "@/components/parley/app/sample-automations"
import { sampleDoings } from "@/components/parley/app/sample-doings"
import { FULL_ACCOUNT, fullAnswers, sampleAnswers, sampleContacts, sampleData, sampleMails, SAMPLE_ACCOUNT } from "@/components/parley/app/sample-data"
import { sampleComments, sampleVersions } from "@/components/parley/app/sample-review"
import { SAMPLE_WORDS } from "@/components/parley/app/sample-words"
import { sampleTopics } from "@/components/parley/app/sample-topics"
import { TEMPLATES } from "@/components/parley/app/templates"

/*
 * A server that is not there: it answers from the browser and keeps what you do
 * in localStorage, so the whole app can be tried without an account. It sends
 * nothing anywhere. Write your own ParleyApi in its place before real people use it.
 *
 * - Any email works, and opens the account of jo@example.com, which has forms and answers in it.
 * - An email that starts with "new", such as new@example.com, has nothing in it yet. So has one that signed up here.
 * - full@example.com has the same forms on the free plan, which is full.
 * - parley/join/sam is an invite that waits for an answer.
 * - Any password works, but "wrong-password" is refused.
 * - The code of the second step is any six numbers but 404404, and the spare codes work once each.
 * - No email is sent. The link to a new account opens by itself after a few seconds, and the one for a new
 *   password is /parley/sign-in?step=new-password.
 * - An answer with the text "fail" in it is not sent, to see what the form says then.
 * - A webhook whose address has "fail" in it answers with an error.
 * - An email to an address with "fail" in it does not arrive.
 * - A file of people with "fail" in an address is not brought in.
 * - A web address of your own is found on the second look. One with "fail" in it never is.
 * - A website with "fail" in its address can't be read, and the colours of any other are made up.
 * - Any real card number works, such as 4242 4242 4242 4242. 4000 0000 0000 0002 is refused.
 * - In a form, 4000 0000 0000 0119 is charged, but the answer gets lost on the way. Check the payment, and it is there.
 */
const KEY = "parley-sample"

type Charge = { key: string; answerId: string; formId: string; questionId: string; receipt: ParleyReceipt }
type Server = { signedIn: boolean; data: ParleyData; answers: FormAnswer[]; /** Deleted, and can come back. */ bin?: ParleyBinnedForm[]; /** What was paid in forms. */ charges?: Charge[]; /** What was sent, the newest first. */ mails?: FormSentMail[]; /** The forms this browser answered. */ said?: string[]; contacts?: ParleyContacts; automations?: FormAutomation[]; runs?: FormRun[]; comments?: FormComment[]; versions?: FormVersion[]; /** What people did, the newest first. */ doings?: FormDoing[]; /** Why someone stopped their plan. */ left?: unknown[]; /** Who is asked for a code when they sign in, by address, with the spare codes that are left. */ steps?: Record<string, { spare: string[]; trusted?: boolean }> }

/*
 * What was read last, until the code that asked is done or something is written. One page
 * asks hundreds of times in a row, and each time all of it would be read again. Everyone who
 * asks gets the same thing, so never change it: write a new one.
 */
let held: { server: Server | null } | undefined
function read(): Server | null {
  if (held) return held.server
  try {
    held = { server: JSON.parse(localStorage.getItem(KEY) ?? "null") }
  } catch {
    return null
  }
  queueMicrotask(() => (held = undefined))
  return held.server
}
function write(server: Server) {
  held = undefined
  localStorage.setItem(KEY, JSON.stringify(server))
}

function make(account: ParleyAccount, signedIn: boolean): Server {
  const answers = account.email === FULL_ACCOUNT.email ? fullAnswers() : account.email === SAMPLE_ACCOUNT.email ? sampleAnswers() : []
  const data = sampleData(account, answers)
  const contacts = sampleContacts(data.forms, answers)
  return { signedIn, answers, data, contacts, ...sampleAutomations(data.forms, answers, contacts) }
}

/** What is kept. Someone who opens a form first finds the forms of the sample account. */
function server() {
  const kept = read()
  if (kept) return kept
  const fresh = make(SAMPLE_ACCOUNT, false)
  write(fresh)
  return fresh
}
function change(edit: (data: ParleyData) => Partial<ParleyData>) {
  const now = server()
  write({ ...now, data: { ...now.data, ...edit(now.data) } })
}
const editForm = (id: string, edit: (form: FormRecord) => Partial<FormRecord>) => change((data) => ({ forms: data.forms.map((form) => (form.id === id ? { ...form, ...edit(form) } : form)) }))

/** Writes down who did something. */
function note(kind: FormDoingKind, about?: string, formId?: string) {
  const now = server()
  const { id, name } = now.data.account
  write({ ...now, doings: [{ id: newId("doing"), at: new Date().toISOString(), who: id, name, kind, about, formId }, ...doingsNow(now)].slice(0, 500) })
}
const doingsNow = ({ doings, data }: Server) => doings ?? (data.account.email === SAMPLE_ACCOUNT.email ? sampleDoings(data.forms) : [])
const nameOfForm = (id: string) => server().data.forms.find((form) => form.id === id)?.name
const nameOfMember = (id: string) => {
  const member = server().data.members.find((one) => one.id === id)
  return member && (member.name || member.email)
}

const takeOut = (id: string) => change((data) => ({ members: data.members.filter((member) => member.id !== id), spaces: data.spaces.map((space) => ({ ...space, people: space.people?.filter((one) => one.id !== id) })) }))

/* One browser holds one workspace. Someone who is in it goes on there, and anyone else starts over. */
function enter(account: ParleyAccount) {
  opensAt = 0
  const now = read()
  const member = now?.data.members.find((one) => one.email === account.email && !one.invited)
  if (now && member && now.data.account.id !== member.id) {
    write({ ...now, signedIn: true, doings: doingsNow(now), data: { ...now.data, account: { id: member.id, name: member.name, email: member.email, welcomed: true }, security: { ...now.data.security, twoStep: !!now.steps?.[member.email] } } })
    return note("signed-in", "This browser")
  }
  write(now?.data.account.email === account.email ? { ...now, signedIn: true } : make(account, true))
  note("signed-in", "This browser")
}

const accountOf = (email: string, welcomed = true): ParleyAccount => ([SAMPLE_ACCOUNT, FULL_ACCOUNT].find((one) => one.email === email.toLowerCase()) ?? { id: email.toLowerCase(), name: nameOf(email), email: email.toLowerCase(), welcomed })

/** Who an email logs in as. One that nobody here has opens the sample account. */
function whoHas(email: string) {
  const mail = email.trim().toLowerCase()
  const now = read()?.data
  const here = now && (now.account.email === mail || now.members.some((one) => one.email === mail && !one.invited))
  return here || mail === FULL_ACCOUNT.email || hasOwn("parley", mail) ? accountOf(mail) : SAMPLE_ACCOUNT
}

/* Who gave the right password, and still has to give a code. */
let half: ParleyAccount | undefined
function enterOrAsk(account: ParleyAccount) {
  const step = read()?.steps?.[account.email]
  if (!step || step.trusted) return enter(account)
  half = account
  return { secondStep: true as const }
}
const spareCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (n, at) => (at === 4 ? "-" : "") + "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join("")

/* Who the last link went to. The link can open in a new page, so it is kept. */
const LINKED = "parley-sample-linked"
let linked = ""
const linkedTo = () => linked || localStorage.getItem(LINKED) || SAMPLE_ACCOUNT.email
/* When the link to a new account opens by itself, or 0 when nobody waits for one. */
let opensAt = 0
/* What each key was answered. The same key is the same payment, so a second try charges nothing. */
const paid = new Map<string, Pick<ParleyData, "billing" | "usage">>()

const refused = (number: string) => number.replace(/\D/g, "") === "4000000000000002"
const shownCard = (number: string, expires: string) => ({ brand: number.startsWith("4") ? "Visa" : "Card", last4: number.replace(/\D/g, "").slice(-4), expires })
const billTo = () => {
  const { account, billing } = server().data
  return billing.to ?? { name: account.name, address: "", taxId: "", email: account.email }
}
const wordsOfCard = ({ brand, last4 }: { brand: string; last4: string }) => `${brand}, ends in ${last4}`
const nextInvoice = ({ invoices }: ParleyData["billing"]) => `P-${1040 + invoices.length}`
const lineOfPlan = ({ name, perSeat }: ParleyPlan, cycle: ParleyCycle, seats: number) => `${name}${perSeat ? `, ${seats} ${seats === 1 ? "person" : "people"}` : ""}, one ${cycle === "yearly" ? "year" : "month"}`
const device = (): FormAnswer["device"] => (window.matchMedia("(pointer: fine)").matches ? "computer" : Math.min(window.innerWidth, window.innerHeight) < 600 ? "phone" : "tablet")

function deliver(form: FormRecord): FormRecord["connections"] {
  return form.connections.map((one) => (one.on ? { ...one, log: [delivery(one), ...one.log].slice(0, 20) } : one))
}
const delivery = ({ app, target }: FormRecord["connections"][number]) => {
  const ok = !target.includes("fail")
  return { id: newId("delivery"), at: new Date().toISOString(), ok, said: app === "webhook" ? (ok ? "200 OK" : "500 Server error") : ok ? "Added" : "It was not found" }
}

/* Someone else booked it. A few are gone from the start, so it looks like a real week. */
const isTaken = (formId: string, questionId: string, time: string, mine?: string) =>
  [...time].reduce((sum, letter) => sum * 7 + letter.charCodeAt(0), 0) % 4 === 0 || server().answers.some((one) => one.formId === formId && one.id !== mine && one.finishedAt && one.values[questionId] === time)

/* In place of a cookie: the password this browser gave for a form. */
const DOORS = "parley-sample-doors"
function doors(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(DOORS) ?? "{}")
  } catch {
    return {}
  }
}
const NOT_IN = "This form has a password now. Load the page again."
const isIn = ({ id, settings }: FormRecord) => !settings.password || doors()[id] === settings.password
/** Counts something for the link that someone came by. */
const countSource = (form: FormRecord, key: string | undefined, what: "views" | "answers") => form.sources?.map((one) => (one.key === key ? { ...one, [what]: one[what] + 1 } : one))
const counted = (form: FormRecord, id: string) => {
  const found = form.sources?.find((one) => one.id === id)
  return found && { views: found.views, answers: found.answers }
}
/** Whether this person sent their one answer before. */
function hasSaid({ id, live, settings }: FormRecord, sent?: ParleySending) {
  const { said, answers } = server()
  if (settings.once === "browser") return !!said?.includes(id)
  const email = settings.once === "email" && sent && live && addressOf(live, sent.values)?.toLowerCase()
  return !!email && answers.some((one) => one.formId === id && one.id !== sent.id && one.finishedAt && !one.spam && addressOf(live, one.values)?.toLowerCase() === email)
}

/* What the person who is signed in may see and do. */
const may = () => mayOf(server().data.members, server().data.account.id)
const sees = ({ spaceId }: { spaceId: string }) => !!may().in(server().data.spaces.find((one) => one.id === spaceId))
/** The answers this person may read: not of a form in the bin or in a closed space, and not over the limit of the plan. */
function answersOut() {
  const { answers, data } = server()
  const out = new Set(data.forms.filter(sees).map((form) => form.id))
  const { used, limit } = data.usage.answers
  const held = heldBack(answers, used - limit)
  return answers.filter((one) => out.has(one.formId) && !held.has(one))
}
/** Also a form in the bin, which can come back. */
const canSee = (formId: string) => [...server().data.forms, ...(server().bin ?? []).map((one) => one.form)].some((form) => form.id === formId && sees(form))
/** A page belongs to the space of its form. When that form is gone for good, whoever manages can give it another one. */
const seesLanding = ({ formId }: FormLanding) => canSee(formId) || (may().manages && ![...server().data.forms, ...(server().bin ?? []).map((one) => one.form)].some((form) => form.id === formId))
const editLanding = (id: string, edit: (page: FormLanding) => Partial<FormLanding>) => change(({ landings = [] }) => ({ landings: landings.map((page) => (page.id === id ? { ...page, ...edit(page) } : page)) }))
/** Deletes forms in the bin for good. One that was taken out of it stays. */
function forget(ids: string[]) {
  const now = server()
  const gone = new Set((now.bin ?? []).map((one) => one.form.id).filter((id) => ids.includes(id)))
  write({ ...now, bin: now.bin?.filter((one) => !gone.has(one.form.id)), answers: now.answers.filter((one) => !gone.has(one.formId)), comments: commentsNow(now).filter((one) => !gone.has(one.formId)), versions: versionsNow(now).filter((one) => !gone.has(one.formId)) })
}

const contactsNow = ({ contacts, data, answers }: Server) => contacts ?? sampleContacts(data.forms, answers.filter((one) => one.id.startsWith(`${one.formId}-`)))
function editContacts(edit: (now: ParleyContacts) => Partial<ParleyContacts>) {
  const now = server()
  const before = contactsNow(now)
  write({ ...now, contacts: { ...before, ...edit(before) } })
}
const newContact = (email: string, from: FormContact["from"]): FormContact => ({ id: newId("contact"), email, name: "", phone: "", company: "", groups: [], fields: {}, note: "", from, addedAt: new Date().toISOString() })
/** Someone who gave their address in a form is a contact from then on. */
function meet(content: FormRecord["draft"], sent: Pick<FormAnswer, "values">, finished = true) {
  const person = personIn(content, sent.values)
  if (!person) return
  editContacts(({ contacts }) => {
    const before = contacts.find((one) => hasAddress(one, person.email))
    const next = { ...mergePerson(before ?? newContact(person.email, "form"), person), ...(finished && { lastAt: new Date().toISOString() }) }
    return { contacts: before ? contacts.map((one) => (one === before ? next : one)) : [next, ...contacts] }
  })
}

const mailsNow = ({ mails, data }: Server) => mails ?? sampleMails(data.forms)
/* No email is sent. It is only written down, with 300 at most. */
function sendMails(formId: string, mails: Pick<FormSentMail, "kind" | "to" | "subject" | "answerId" | "automationId">[]) {
  const now = server()
  const sent = mails.map((mail): FormSentMail => ({ ...mail, id: newId("mail"), formId, at: new Date().toISOString(), ...(mail.to.includes("fail") ? { state: "failed", why: "This address does not exist." } : { state: "sent" }) }))
  write({ ...now, mails: [...sent, ...mailsNow(now)].slice(0, 300) })
  return sent
}
const lineOf = (kind: FormSentMail["kind"], mail: FormReadyMail, answerId?: string) => mail.to.map((to) => ({ kind, to, subject: mail.subject, answerId }))
/** One of the two emails of a form, ready to go. */
function mailFor(form: FormRecord, kind: FormMailKind, answer?: Pick<FormAnswer, "values" | "hidden" | "language">) {
  const { account, preferences } = server().data
  /* The person gets theirs in the language they answered in. */
  const content = inLanguage(form.live ?? form.draft, kind === "thanks" ? answer?.language : undefined)
  return mailOf({ kind, mail: form.settings.mails?.[kind], content, name: form.name, by: preferences.organization, owner: preferences.replyTo || account.email, answer, language: kind === "news" ? "en" : form.settings.mails?.thanks && (form.live ?? form.draft).language })
}

const commentsNow = ({ comments, data }: Server) => comments ?? sampleComments(data.forms)
const versionsNow = ({ versions, data }: Server) => versions ?? sampleVersions(data.forms)
function editComment(id: string, edit: (comment: FormComment) => FormComment | null) {
  const now = server()
  const all = commentsNow(now)
  const before = all.find((one) => one.id === id)
  if (!before) return
  const after = edit(before)
  write({ ...now, comments: all.flatMap((one) => (one !== before ? [one] : after ? [after] : [])) })
  return after
}
const said = (text: string) => {
  const { id, name } = server().data.account
  return { id: newId("comment"), by: { id, name }, at: new Date().toISOString(), text }
}
const GONE = "This comment is not there any more."

/* ---- Automations ---- */

const isRunning = (one: FormAutomation, { data, ...now }: Server) => one.on && !automationIssues(one, data.forms, contactsNow({ data, ...now }).groups).length
const worldFor = (person: FormContact, since: string) => {
  const now = server()
  const { groups } = contactsNow(now)
  return { person, groups, forms: now.data.forms, hasAnswered: (id: string) => answeredSince(person, now.data.forms.find((one) => one.id === id), now.answers, since) }
}
function keepRun(run: FormRun) {
  const now = server()
  const runs = [run, ...(now.runs ?? []).filter((one) => one.id !== run.id)]
  const mine = runs.filter((one) => one.automationId === run.automationId)
  write({ ...now, runs, automations: now.automations?.map((one) => (one.id === run.automationId ? { ...one, started: mine.length, going: mine.filter(({ state }) => state === "going").length } : one)) })
}
/** Goes on with someone, and does what comes out of it. */
function move(automation: FormAutomation, run: FormRun, depth = 0) {
  const person = contactsNow(server()).contacts.find((one) => one.id === run.contactId)
  if (!person) return keepRun({ ...run, state: "out", next: undefined, wakesAt: undefined })
  const { run: after, does } = goOn(automation, run, worldFor(person, run.startedAt))
  if (after === run) return
  keepRun(after)
  does.forEach((one) => doOne(automation, after.id, person, one, depth))
}
function doOne(automation: FormAutomation, runId: string, person: FormContact, one: FormAutomationDoing, depth: number) {
  if (one.kind === "group") {
    /* The steps before this one may have changed their groups. */
    const groups = contactsNow(server()).contacts.find(({ id }) => id === person.id)?.groups
    if (!groups || groups.includes(one.groupId) === one.on) return
    editContacts(({ contacts }) => ({ contacts: contacts.map((contact) => (contact.id === person.id ? inGroup(contact, one.groupId, one.on) : contact)) }))
    if (one.on) joined([person.id], one.groupId, depth + 1)
    return
  }
  const [mail] = sendMails(one.formId ?? "", [{ kind: "auto", to: one.to, subject: one.subject, ...(one.kind === "mail" && { automationId: automation.id }) }])
  const run = server().runs?.find(({ id }) => id === runId)
  if (mail.state === "failed" && run) keepRun({ ...run, log: run.log.map((line) => (line.stepId === one.stepId && !line.why ? { ...line, mail: undefined, why: mail.why } : line)) })
}
const inGroup = (contact: FormContact, group: string, on: boolean): FormContact => ({ ...contact, groups: [...contact.groups.filter((id) => id !== group), ...(on ? [group] : [])] })
/** Puts someone at the start, unless they are on their way already. */
function begin(automation: FormAutomation, contactId: string, answerId?: string, depth = 0) {
  const now = server()
  const person = contactsNow(now).contacts.find((one) => one.id === contactId)
  if (!person || now.runs?.some((one) => one.automationId === automation.id && one.contactId === contactId && (one.state === "going" || (answerId && one.answerId === answerId)))) return false
  const run = startRun(automation, person, newId("run"), Date.now(), answerId)
  keepRun(run)
  move(automation, run, depth)
  return true
}
/* Two automations could put someone in each other's group for ever, so it stops after a few. */
function joined(ids: string[], group: string, depth = 0) {
  if (depth > 5) return
  for (const one of server().automations ?? []) if (one.start.kind === "group" && one.start.groupId === group && isRunning(one, server())) ids.forEach((id) => begin(one, id, undefined, depth))
}
/** What a real server does every minute: waits that are over, and people who stopped halfway. */
function tick() {
  for (const automation of server().automations ?? []) {
    const now = server()
    if (!isRunning(automation, now)) continue
    const { formId, kind } = automation.start
    const form = kind === "stopped" && now.data.forms.find((one) => one.id === formId)
    if (form)
      for (const { answer, email } of whoStopped(form.id, form.live ?? form.draft, now.answers, automation.onAt ?? automation.updatedAt)) {
        if (server().runs?.some((one) => one.automationId === automation.id && one.answerId === answer.id)) continue
        meet(form.live ?? form.draft, answer, false)
        const person = contactsNow(server()).contacts.find((one) => hasAddress(one, email))
        if (person) begin(automation, person.id, answer.id)
      }
    for (const run of now.runs ?? []) if (run.automationId === automation.id && run.state === "going" && run.wakesAt && Date.parse(run.wakesAt) <= Date.now()) move(automation, run)
  }
}

/** Puts an answer in, or brings the one with this id up to date. */
function put(sent: ParleySending, more: Partial<FormAnswer>) {
  const now = server()
  const before = now.answers.find((one) => one.id === sent.id)
  const answer: FormAnswer = { score: 0, device: device(), ...before, ...sent, ...more }
  write({ ...now, answers: [answer, ...now.answers.filter((one) => one.id !== sent.id)] })
}

const answers: ParleyApi = {
  async load() {
    if (opensAt && Date.now() >= opensAt && !read()?.signedIn) await sampleApi.newPassword("")
    const now = read()
    if (!now?.signedIn) return null
    const { data } = now
    return { ...data, spaces: data.spaces.filter((one) => may().in(one)), forms: data.forms.filter(sees), landings: data.landings?.filter(seesLanding) }
  },
  async logIn(email, password) {
    await wait(600)
    if (password === "wrong-password") return "That email and password don't match."
    return enterOrAsk(whoHas(email))
  },
  async giveCode({ code, spare, trust }) {
    await wait(500)
    const now = server()
    const step = half && now.steps?.[half.email]
    if (!half || !step) return "That took too long. Log in again."
    const given = code.toLowerCase()
    if (spare ? !step.spare.includes(given) : !takesCode(code)) return spare ? "That spare code is not right, or it was used." : "That code is not right. Wait for the next one, and try again."
    write({ ...now, steps: { ...now.steps, [half.email]: { spare: step.spare.filter((one) => !spare || one !== given), trusted: trust } } })
    enter(half)
    half = undefined
  },
  async signUp({ email }) {
    await wait(600)
    linked = email
    opensAt = Date.now() + LINK_OPENS
  },
  async sendLink(email, reason) {
    await wait(500)
    linked = email
    localStorage.setItem(LINKED, email)
    opensAt = reason === "sign-up" ? Date.now() + LINK_OPENS : 0
  },
  async newPassword() {
    await wait(500)
    if (!opensAt) return enterOrAsk(whoHas(linkedTo()))
    keepSignUp("parley", linked)
    return enter(accountOf(linked, false))
  },
  async signInWith() {
    await wait(700)
    enter(SAMPLE_ACCOUNT)
  },
  async signOut() {
    write({ ...server(), signedIn: false })
  },
  async openInvite(code) {
    await wait(350)
    const { members, preferences } = server().data
    const member = members.find((one) => one.id === code && one.invited)
    return member ? { workspace: preferences.organization || "A workspace", by: members.find((one) => one.role === "owner")?.name ?? "Someone", role: member.role, email: member.email } : null
  },
  /* One browser holds one workspace, so whoever says yes goes on as that person. */
  async joinWorkspace(code, { name }) {
    await wait(700)
    const now = server()
    const member = now.data.members.find((one) => one.id === code && one.invited)
    if (!member) return { error: "This invite was used, or taken back." }
    const joined = { ...member, name: name || nameOf(member.email), invited: undefined }
    write({ ...now, signedIn: true, doings: doingsNow(now), data: { ...now.data, account: { id: joined.id, name: joined.name, email: joined.email, welcomed: true }, members: now.data.members.map((one) => (one === member ? joined : one)) } })
    note("person-joined")
  },
  async declineInvite(code) {
    await wait(400)
    change((data) => ({ members: data.members.filter((one) => one.id !== code || !one.invited) }))
  },
  async deleteAccount() {
    await wait(500)
    if (may().role === "owner") return localStorage.removeItem(KEY)
    const { account } = server().data
    note("person-removed", account.name)
    takeOut(account.id)
    write({ ...server(), signedIn: false })
  },

  async saveForm(form) {
    await wait(120)
    const before = server().data.forms.find((one) => one.id === form.id)
    if (before && !before.settings.closed && form.settings.closed) note("form-closed", form.name, form.id)
    const taken = server().data.forms.filter((one) => one.id !== form.id).map((one) => one.slug)
    const slug = taken.includes(form.slug) ? freeSlug(form.name, taken) : form.slug
    if (!before) note("form-made", form.name, form.id)
    change((data) => ({ forms: data.forms.some((one) => one.id === form.id) ? data.forms.map((one) => (one.id === form.id ? { ...one, ...form, saved: one.saved, columns: one.columns, report: one.report, slug: one.slug, live: one.live, publishedAt: one.publishedAt, views: one.views, answers: one.answers, sources: form.sources?.map((mine) => ({ ...mine, views: 0, answers: 0, ...counted(one, mine.id) })), connections: form.connections.map((mine) => ({ ...mine, log: one.connections.find((other) => other.id === mine.id)?.log ?? mine.log })) } : one)) : [{ ...form, slug }, ...data.forms] }))
    if (slug !== form.slug && !before) return { slug }
  },
  async saveResults(formId, results) {
    await wait(120)
    editForm(formId, () => results)
  },
  async publishForm(id) {
    await wait(500)
    const form = server().data.forms.find((one) => one.id === id)
    if (!form) return { error: "This form is not there any more." }
    const issue = issuesIn(form.draft)[0]
    if (issue) return { error: issue.text }
    const publishedAt = new Date().toISOString()
    const now = server()
    write({ ...now, versions: [{ id: newId("version"), formId: id, at: publishedAt, by: now.data.account.name, content: form.draft }, ...versionsNow(now)].slice(0, 60) })
    editForm(id, () => ({ live: form.draft, publishedAt }))
    note("form-published", form.name, id)
    return { publishedAt }
  },
  async loadVersions(formId) {
    await wait(350)
    return canSee(formId) ? versionsNow(server()).filter((one) => one.formId === formId) : []
  },
  async nameVersion(id, note) {
    await wait(250)
    const now = server()
    write({ ...now, versions: versionsNow(now).map((one) => (one.id === id ? { ...one, note: note || undefined } : one)) })
  },
  async loadComments(formId) {
    await wait(300)
    return canSee(formId) ? commentsNow(server()).filter((one) => one.formId === formId) : []
  },
  async addComment(formId, about, text) {
    await wait(300)
    const comment: FormComment = { ...said(text), formId, about, replies: [] }
    const now = server()
    write({ ...now, comments: [comment, ...commentsNow(now)] })
    return comment
  },
  async replyComment(id, text) {
    await wait(300)
    return editComment(id, (one) => ({ ...one, replies: [...one.replies, said(text)] })) ?? { error: GONE }
  },
  async closeComment(id, done) {
    await wait(200)
    if (!editComment(id, (one) => ({ ...one, done }))) return { error: GONE }
  },
  async deleteComment(id) {
    await wait(250)
    editComment(id, () => null)
  },
  /* It knows the words of the pottery studio. Ask your AI here instead. */
  async translate(_formId, language, texts) {
    await wait(1300)
    const known = SAMPLE_WORDS[language] ?? {}
    const found = Object.fromEntries(texts.flatMap(({ key, text }) => (known[text] ? [[key, known[text]]] : [])))
    return Object.keys(found).length ? found : { error: "This sample only knows the words of its own forms. Put your translator in its place." }
  },
  async deleteForms(ids) {
    await wait(300)
    const now = server()
    const deletedAt = new Date().toISOString()
    const gone = now.data.forms.filter((form) => ids.includes(form.id)).map((form) => ({ form, deletedAt }))
    /* Written down now, because the sample ones are made for the forms that are here. */
    write({ ...now, mails: mailsNow(now), comments: commentsNow(now), versions: versionsNow(now), bin: [...gone, ...(now.bin ?? [])], data: { ...now.data, forms: now.data.forms.filter((form) => !ids.includes(form.id)) }, doings: doingsNow(now) })
    gone.forEach(({ form }) => note("form-binned", form.name, form.id))
  },
  async loadBin() {
    await wait(350)
    const old = (server().bin ?? []).filter((one) => daysLeft(one.deletedAt) === 0).map((one) => one.form.id)
    if (old.length) forget(old)
    return (server().bin ?? []).filter(({ form }) => sees(form))
  },
  async restoreForms(ids) {
    await wait(400)
    const now = server()
    const { spaces } = now.data
    const taken = now.data.forms.map((form) => form.slug)
    const back = (now.bin ?? []).filter((one) => ids.includes(one.form.id)).map(({ form }) => {
      const slug = taken.includes(form.slug) ? freeSlug(form.name, taken) : form.slug
      taken.push(slug)
      return { ...form, slug, spaceId: spaces.some((one) => one.id === form.spaceId) ? form.spaceId : spaces[0].id }
    })
    if (!back.length) return { error: "This form is not in the bin any more." }
    write({ ...now, bin: now.bin?.filter((one) => !ids.includes(one.form.id)), data: { ...now.data, forms: [...back, ...now.data.forms] } })
    back.forEach((form) => note("form-restored", form.name, form.id))
    return back
  },
  async emptyBin(ids) {
    await wait(350)
    server().bin?.forEach(({ form }) => ids.includes(form.id) && note("form-deleted", form.name))
    forget(ids)
  },
  async setSlug(id, slug) {
    await wait(400)
    if (server().data.forms.some((form) => form.slug === slug && form.id !== id)) return { error: "Another form has this link already." }
    editForm(id, () => ({ slug }))
  },
  /* It looks for the template that shares the most words. Ask your AI here instead. */
  async describeForm(words) {
    await wait(1600)
    const said = words.toLowerCase()
    if (/\bfail\b/.test(said)) return { error: "It did not work this time. Try again, or start from a template." }
    const best = TEMPLATES.map((one) => ({ one, hits: `${one.name} ${one.about} ${one.words}`.toLowerCase().split(/\W+/).filter((word) => word.length > 3 && said.includes(word)).length })).sort((a, b) => b.hits - a.hits)[0]
    if (best.hits > 0) return { name: best.one.name, content: structuredClone(best.one.content) }
    const content = emptyContent()
    return { name: words.trim().slice(0, 48), content: { ...content, welcome: { title: words.trim().slice(0, 80), text: "It takes a minute.", button: "Start" }, questions: readQuestions("What is your name?*\nWhat brings you here?\nHow likely are you to come back?\nYour email") } }
  },
  async saveSpace(space) {
    await wait(250)
    if (!server().data.spaces.some((one) => one.id === space.id)) note("space-made", space.name)
    change(({ spaces }) => ({ spaces: spaces.some((one) => one.id === space.id) ? spaces.map((one) => (one.id === space.id ? { ...one, name: space.name } : one)) : [...spaces, space] }))
  },
  async shareSpace(id, people) {
    await wait(250)
    note("space-access", server().data.spaces.find((one) => one.id === id)?.name)
    change(({ spaces }) => ({ spaces: spaces.map((one) => (one.id === id ? { ...one, people } : one)) }))
  },
  async deleteSpace(id) {
    await wait(300)
    const now = server()
    const spaces = now.data.spaces.filter((one) => one.id !== id)
    if (!spaces.length) return
    const moved = (form: FormRecord) => (form.spaceId === id ? { ...form, spaceId: spaces[0].id } : form)
    /* The ones in the bin too, or nobody could bring them back. */
    write({ ...now, bin: now.bin?.map((one) => ({ ...one, form: moved(one.form) })), data: { ...now.data, spaces, forms: now.data.forms.map(moved) } })
  },
  async sendInvites(formId, asked) {
    await wait(700)
    const quiet = new Set(contactsNow(server()).contacts.flatMap((one) => (one.quiet ? [one.email] : [])))
    const emails = asked.filter((email) => !quiet.has(email.toLowerCase()))
    if (!emails.length) return { error: asked.length === 1 ? "This person asked for no more emails." : "These people asked for no more emails." }
    const invites = emails.map((email) => ({ id: newId("invite"), email, sentAt: new Date().toISOString() }))
    editForm(formId, (form) => ({ invites: [...invites, ...form.invites] }))
    const form = server().data.forms.find((one) => one.id === formId)
    sendMails(formId, emails.map((to) => ({ kind: "invite", to, subject: form?.name ?? "" })))
    return invites
  },

  async loadMails(formId) {
    await wait(300)
    return canSee(formId) ? mailsNow(server()).filter((mail) => mail.formId === formId) : []
  },
  async sendTestMail(formId, kind, to) {
    await wait(700)
    const form = server().data.forms.find((one) => one.id === formId)
    if (!form) return { error: "This form is not there any more." }
    return sendMails(formId, [{ kind: "test", to, subject: mailFor(form, kind)!.subject }])[0]
  },
  async sendMailAgain(formId, id) {
    await wait(700)
    const now = server()
    const mail = mailsNow(now).find((one) => one.id === id && one.formId === formId)
    if (!mail) return { error: "This email is not there any more." }
    const sent: FormSentMail = mail.to.includes("fail") ? { ...mail, at: new Date().toISOString() } : { ...mail, at: new Date().toISOString(), state: "sent", why: undefined }
    write({ ...now, mails: [sent, ...mailsNow(now).filter((one) => one.id !== id)] })
    return sent
  },

  async loadPulse(days) {
    await wait(400)
    return pulseOf(answersOut(), days)
  },
  async loadLatest(filter, most) {
    await wait(350)
    const all = latestOf(answersOut(), server().data.forms, filter)
    return { answers: all.slice(0, most), more: all.length > most }
  },
  async find(text) {
    await wait(450)
    const words = text.toLowerCase().split(/\s+/).filter(Boolean)
    const people = contactsNow(server()).contacts.filter((one) => words.every((word) => `${one.name} ${one.email}`.toLowerCase().includes(word)))
    return { people: people.slice(0, 20), answers: latestOf(answersOut(), server().data.forms, { text }).slice(0, 40) }
  },
  async loadAnswers(formId) {
    await wait(350)
    return answersOut().filter((answer) => answer.formId === formId).sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  },
  async changeAnswers(formId, ids, edit) {
    await wait(120)
    const picked = new Set(ids)
    const now = server()
    const moved = edit.spam === undefined ? [] : now.answers.filter((answer) => picked.has(answer.id) && answer.finishedAt && !!answer.spam !== edit.spam)
    write({ ...now, answers: now.answers.map((answer) => (picked.has(answer.id) ? { ...answer, ...edit } : answer)) })
    if (edit.spam !== undefined) change(({ landings }) => ({ landings: countLandings(landings, moved, edit.spam ? -1 : 1) }))
    if (edit.spam !== undefined) editForm(formId, (form) => ({ sources: countAnswers(form.sources, moved, edit.spam ? -1 : 1), answers: server().answers.filter((answer) => answer.formId === formId && answer.finishedAt && !answer.spam).length }))
  },
  async deleteAnswers(formId, ids) {
    await wait(300)
    const picked = new Set(ids)
    const now = server()
    const gone = now.answers.filter((answer) => picked.has(answer.id) && answer.finishedAt && !answer.spam)
    write({ ...now, answers: now.answers.filter((answer) => !picked.has(answer.id)) })
    change(({ landings }) => ({ landings: countLandings(landings, gone, -1) }))
    editForm(formId, (form) => ({ answers: form.answers - gone.length, sources: countAnswers(form.sources, gone, -1) }))
    note("answers-deleted", nameOfForm(formId), formId)
  },
  /* It knows a few words of a pottery studio. Ask your AI here instead. */
  async findTopics(formId, questionId) {
    await wait(1400)
    return sampleTopics(answersOut().filter((answer) => answer.formId === formId && !answer.spam), questionId)
  },
  /* Another tab that saves tells this one. */
  watch(onChange) {
    const heard = (event: StorageEvent) => event.key === KEY && onChange()
    window.addEventListener("storage", heard)
    return () => window.removeEventListener("storage", heard)
  },

  async openForm(slug, { password, source } = {}) {
    await wait(password === undefined ? 250 : 500)
    const { data } = server()
    const form = data.forms.find((one) => one.slug === slug)
    if (!form?.live) return null
    const { theme, language, words } = form.live
    const about = { formId: form.id, name: form.name, badge: data.billing.plan === "free", look: { theme, language, words, languages: languagesOf(form.live) } }
    const state = stateOf(form, localDay())
    if (state === "closed") return { ...about, state, text: form.settings.closedText }
    if (state === "soon") return { ...about, state, opensAt: form.settings.opensAt! }
    if (password !== undefined && password === form.settings.password) sessionStorage.setItem(DOORS, JSON.stringify({ ...doors(), [form.id]: password }))
    if (!isIn(form)) return { ...about, state: "locked", wrong: password !== undefined }
    if (hasSaid(form)) return { ...about, state: "said" }
    editForm(form.id, (now) => ({ views: now.views + 1, sources: countSource(now, source, "views") }))
    /* Nobody is asked to fill it in again when a second answer would not count. */
    return { ...about, state: "open", content: form.settings.once ? { ...form.live, endings: form.live.endings.map((ending) => ({ ...ending, again: false })) } : form.live }
  },
  async openReport(slug) {
    await wait(250)
    const { data, answers } = server()
    const form = data.forms.find((one) => one.report?.slug === slug)
    if (!form?.report?.on) return null
    return { page: reportOf(form.live ?? form.draft, answers.filter((answer) => answer.formId === form.id), form.report), by: data.preferences.organization, badge: data.billing.plan === "free" }
  },
  /* They go nowhere from here. */
  async askHelp({ text }) {
    await wait(600)
    if (/\bfail\b/.test(text)) return { error: "It was not sent. Try again." }
  },
  async rateArticle() {
    await wait(300)
  },
  async askAccess(path) {
    await wait(400)
    note("access-asked", path)
  },
  async openLanding(slug) {
    await wait(250)
    const { data } = server()
    const page = data.landings?.find((one) => one.slug === slug)
    const form = data.forms.find((one) => one.id === page?.live?.formId)
    if (!page?.live || !form?.live) return null
    editLanding(page.id, ({ days }) => ({ days: countLanding(days, "views", localDay()) }))
    return { title: landingTitle(page, form.name), content: { sections: page.live.sections, foot: page.live.foot }, theme: form.live.theme, form: { slug: form.slug, name: form.name }, source: page.id, badge: data.billing.plan === "free" }
  },
  async keepAnswer(sent) {
    const form = server().data.forms.find((one) => one.id === sent.formId)
    if (form?.settings.partial && stateOf(form, localDay()) === "live" && isIn(form)) put(sent, { changedAt: new Date().toISOString() })
  },
  async sendAnswer(sent) {
    await wait(600)
    const form = server().data.forms.find((one) => one.id === sent.formId)
    if (!form?.live) return { error: "This form is not there any more." }
    /* One that was paid for always comes in: the money is taken already. */
    const isPaid = server().charges?.some((one) => one.answerId === sent.id)
    const spoken = inLanguage(form.live, sent.language)
    const ours = wordsFor(spoken.language, spoken.words)
    if (!isPaid && stateOf(form, localDay()) !== "live") return { error: form.settings.closedText }
    if (!isPaid && !isIn(form)) return { error: NOT_IN }
    if (Object.values(sent.values).some((value) => value === "fail")) throw new Error("The connection was lost.")
    const { ids, ending, score, variables, tags } = wayThrough(inLanguage(form.live, sent.language), sent.values, sent.hidden)
    for (const { id, kind } of form.live.questions) {
      const value = sent.values[id]
      if (!value || !ids.includes(id)) continue
      if (kind === "payment" && !server().charges?.some((one) => one.formId === form.id && one.questionId === id && one.receipt.id === (value as ParleyReceipt).id)) return { error: "We can't find this payment. Go back and pay again." }
      if (kind === "booking" && isTaken(form.id, id, String(value), sent.id)) return { error: "Someone just took that time. Go back and pick another one." }
    }
    if (form.live.questions.some((question) => ids.includes(question.id) && problemWith(question, sent.values[question.id], 1))) return { error: "An answer is missing. Go back and look at it." }
    const again = server().answers.some((answer) => answer.id === sent.id && answer.finishedAt)
    if (!again && !isPaid && hasSaid(form, sent)) return { error: form.settings.once === "email" ? ours.saidMail : ours.said }
    put(sent, { finishedAt: new Date().toISOString(), endingId: ending.id, score, variables, ...(tags.length && { tags }), lastId: undefined, changedAt: undefined })
    if (again) return
    meet(form.live, sent)
    write({ ...server(), said: [...new Set([...(server().said ?? []), form.id])] })
    const answer = server().answers.find((one) => one.id === sent.id)!
    const person = personIn(form.live, sent.values)
    const contact = person && contactsNow(server()).contacts.find((one) => hasAddress(one, person.email))
    if (contact) for (const one of server().automations ?? []) if (one.start.kind === "answer" && isRunning(one, server()) && startsWith(one, answer, form.live)) begin(one, contact.id, sent.id)
    const emails = Object.values(sent.values).flatMap((value) => (typeof value === "string" ? [value] : typeof value === "object" && !Array.isArray(value) ? [value.email] : []))
    editForm(form.id, (now) => ({ answers: now.answers + 1, sources: countSource(now, sent.source, "answers"), connections: deliver(now), invites: now.invites.map((invite) => (emails.includes(invite.email) ? { ...invite, answered: true } : invite)) }))
    if (sent.source) editLanding(sent.source!, ({ days }) => ({ days: countLanding(days, "answers", localDay()) }))
    for (const kind of ["thanks", "news"] as const) {
      const mail = (kind === "thanks" ? form.settings.copy : form.settings.notify) && mailFor(form, kind, sent)
      if (mail) sendMails(form.id, lineOf(kind, mail, sent.id))
    }
    change(({ usage }) => ({ usage: { ...usage, answers: { ...usage.answers, used: usage.answers.used + 1 } } }))
  },
  /* The file goes nowhere. It has an address in this window, so a recording can be played until the page is loaded again. */
  async sendFile(formId, file) {
    await wait(900)
    const form = server().data.forms.find((one) => one.id === formId)
    if (!form || !isIn(form)) return { error: NOT_IN }
    return { name: file.name, size: file.size, url: URL.createObjectURL(file) }
  },
  async chargeForm({ answerId, formId, questionId, price, currency, key }, card) {
    await wait(1200)
    const now = server()
    const before = now.charges?.find((one) => one.key === key || (one.answerId === answerId && one.questionId === questionId))
    if (before) return { receipt: before.receipt }
    /* Before the money goes: an answer that can't come in is not paid for. */
    const form = now.data.forms.find((one) => one.id === formId)
    if (!form || !isIn(form)) return { error: NOT_IN }
    if (stateOf(form, localDay()) !== "live") return { error: form.settings.closedText }
    const question = form.live?.questions.find((one) => one.id === questionId)
    if (question?.kind !== "payment" || !question.price) return { error: "This payment is not there any more." }
    if (question.price !== price || (question.currency ?? "USD") !== currency) return { error: "The price has changed. Load the page again to see it." }
    if (refused(card.number)) return { error: "Your bank refused this card. Try another one." }
    const receipt = { id: newId("pay"), amount: String(price), currency, last4: card.number.replace(/\D/g, "").slice(-4) }
    write({ ...now, charges: [...(now.charges ?? []), { key, answerId, formId, questionId, receipt }] })
    if (receipt.last4 === "0119") throw new Error("The connection was lost.")
    return { receipt }
  },
  async freeTimes(formId, questionId, from, days) {
    await wait(500)
    const form = server().data.forms.find((one) => one.id === formId)
    const times = form && isIn(form) ? form.live?.questions.find((one) => one.id === questionId)?.times : undefined
    return times ? timesFrom(times, from, days).filter((time) => !isTaken(formId, questionId, time)) : []
  },

  async loadContacts() {
    await wait(350)
    return server().signedIn ? contactsNow(server()) : { contacts: [], groups: [], fields: [] }
  },
  async loadPerson(id) {
    await wait(300)
    const now = server()
    const person = contactsNow(now).contacts.find((one) => one.id === id)
    return person ? eventsOf(person, { forms: now.data.forms.filter(sees), answers: answersOut(), mails: mailsNow(now).filter((mail) => !mail.formId || canSee(mail.formId)) }) : []
  },
  async saveContact(contact) {
    await wait(350)
    if (contactsNow(server()).contacts.some((one) => one.id !== contact.id && one.email === contact.email)) return { error: "You have someone with this address already." }
    const before = contactsNow(server()).contacts.find((one) => one.id === contact.id)?.groups ?? []
    editContacts(({ contacts }) => ({ contacts: contacts.some((one) => one.id === contact.id) ? contacts.map((one) => (one.id === contact.id ? changePerson(one, contact) : one)) : [contact, ...contacts] }))
    for (const group of contact.groups) if (!before.includes(group)) joined([contact.id], group)
  },
  async groupContacts(ids, group, on) {
    await wait(250)
    const picked = new Set(ids)
    const fresh = contactsNow(server()).contacts.filter((one) => picked.has(one.id) && !one.groups.includes(group)).map((one) => one.id)
    editContacts(({ contacts }) => ({ contacts: contacts.map((one) => (picked.has(one.id) ? inGroup(one, group, on) : one)) }))
    if (on) joined(fresh, group)
  },
  async deleteContacts(ids) {
    await wait(300)
    const picked = new Set(ids)
    editContacts(({ contacts }) => ({ contacts: contacts.filter((one) => !picked.has(one.id)) }))
  },
  async importContacts(people, { group, over }) {
    await wait(1100)
    if (people.some((one) => one.email.includes("fail"))) return { error: "The file was not read to the end. Nobody was added. Try again." }
    const { contacts } = contactsNow(server())
    const byEmail = new Map(contacts.map((one) => [one.email, one]))
    const added = people.filter((one) => !byEmail.has(one.email)).length
    for (const person of people) {
      const next = mergePerson(byEmail.get(person.email) ?? newContact(person.email, "file"), person, over)
      byEmail.set(person.email, group && !next.groups.includes(group) ? { ...next, groups: [...next.groups, group] } : next)
    }
    const before = new Set(contacts.map((one) => one.id))
    const all = [...byEmail.values()]
    editContacts(() => ({ contacts: [...all.filter((one) => !before.has(one.id)), ...all.filter((one) => before.has(one.id))] }))
    if (group) joined(people.flatMap(({ email }) => (contacts.find((one) => one.email === email)?.groups.includes(group) ? [] : [byEmail.get(email)!.id])), group)
    return { added, changed: people.length - added }
  },
  async saveContactGroup(group) {
    await wait(250)
    editContacts(({ groups }) => ({ groups: groups.some((one) => one.id === group.id) ? groups.map((one) => (one.id === group.id ? group : one)) : [...groups, group] }))
  },
  async deleteContactGroup(id) {
    await wait(300)
    editContacts(({ groups, contacts }) => ({ groups: groups.filter((one) => one.id !== id), contacts: contacts.map((one) => ({ ...one, groups: one.groups.filter((group) => group !== id) })) }))
  },
  async saveContactField(field) {
    await wait(250)
    editContacts(({ fields }) => ({ fields: fields.some((one) => one.id === field.id) ? fields.map((one) => (one.id === field.id ? field : one)) : [...fields, field] }))
  },
  async deleteContactField(id) {
    await wait(300)
    editContacts(({ fields, contacts }) => ({ fields: fields.filter((one) => one.id !== id), contacts: contacts.map((one) => ({ ...one, fields: Object.fromEntries(Object.entries(one.fields).filter(([key]) => key !== id)) })) }))
  },

  async loadAutomations() {
    await wait(350)
    tick()
    return server().signedIn ? (server().automations ?? []) : []
  },
  async saveAutomation(automation) {
    await wait(200)
    const { automations = [], ...now } = server()
    const before = automations.find((one) => one.id === automation.id)
    const saved = { ...automation, started: before?.started ?? 0, going: before?.going ?? 0, onAt: automation.on ? (before?.on ? before.onAt : new Date().toISOString()) : before?.onAt }
    write({ ...now, automations: before ? automations.map((one) => (one === before ? saved : one)) : [saved, ...automations] })
  },
  async deleteAutomation(id) {
    await wait(300)
    const now = server()
    write({ ...now, automations: now.automations?.filter((one) => one.id !== id), runs: now.runs?.filter((one) => one.automationId !== id) })
  },
  async loadRuns(id) {
    await wait(300)
    tick()
    return (server().runs ?? []).filter((one) => one.automationId === id).sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  },
  async startRuns(id, contactIds) {
    await wait(500)
    const automation = server().automations?.find((one) => one.id === id)
    if (!automation) return { error: "This automation is not there any more." }
    if (!isRunning(automation, server())) return { error: "Turn it on first." }
    const started = contactIds.filter((one) => begin(automation, one)).length
    return started ? { started } : { error: "They are on their way already." }
  },
  async stopRun(id) {
    await wait(300)
    const run = server().runs?.find((one) => one.id === id)
    if (run?.state === "going") keepRun({ ...run, state: "out", next: undefined, wakesAt: undefined })
  },
  async tryAutomation(id, contactId) {
    await wait(700)
    const now = server()
    const automation = now.automations?.find((one) => one.id === id)
    const person = contactsNow(now).contacts.find((one) => one.id === contactId)
    if (!automation || !person) return { error: "This is not there any more. Load the page again." }
    const [issue] = automationIssues(automation, now.data.forms, contactsNow(now).groups)
    if (issue) return { error: issue.text }
    return goOn(automation, startRun(automation, person, "try"), worldFor(person, new Date().toISOString()), Date.now(), true).run
  },

  async connect(app) {
    await wait(900)
    const account = server().data.account.email
    change((data) => ({ connections: { ...data.connections, [app]: account } }))
    return { account }
  },
  async disconnect(app) {
    await wait(400)
    change((data) => ({
      connections: Object.fromEntries(Object.entries(data.connections).filter(([id]) => id !== app)),
      forms: data.forms.map((form) => ({ ...form, connections: form.connections.filter((one) => one.app !== app) })),
    }))
  },
  async testConnection(formId, connectionId, deliveryId) {
    await wait(800)
    editForm(formId, (form) => ({
      connections: form.connections.map((one) => {
        if (one.id !== connectionId) return one
        const sent = delivery(one)
        /* Sent once more, a delivery stays one line in the list. */
        return { ...one, log: deliveryId ? one.log.map((old) => (old.id === deliveryId ? { ...sent, id: old.id } : old)) : [sent, ...one.log] }
      }),
    }))
    const form = server().data.forms.find((one) => one.id === formId)
    return form ?? { error: "This form is not there any more." }
  },
  async makeKey(name) {
    await wait(400)
    const secret = `plain_sample_${Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, "0")).join("")}`
    const key = { id: newId("key"), name, last4: secret.slice(-4), createdAt: new Date().toISOString() }
    change((data) => ({ keys: [key, ...data.keys] }))
    note("key-made", name)
    return { key, secret }
  },
  async deleteKey(id) {
    await wait(300)
    note("key-deleted", server().data.keys.find((key) => key.id === id)?.name)
    change((data) => ({ keys: data.keys.filter((key) => key.id !== id) }))
  },

  async saveKit(kit) {
    await wait(150)
    change(({ kits = [] }) => ({ kits: kits.some((one) => one.id === kit.id) ? kits.map((one) => (one.id === kit.id ? kit : one)) : [kit, ...kits] }))
  },
  async deleteKit(id) {
    await wait(300)
    change(({ kits = [], preferences }) => ({ kits: kits.filter((one) => one.id !== id), preferences: preferences.theme === id ? { ...preferences, theme: "plum" } : preferences }))
  },
  async saveLanding(page) {
    await wait(150)
    const taken = (server().data.landings ?? []).filter((one) => one.id !== page.id).map((one) => one.slug)
    const slug = taken.includes(page.slug) ? freeSlug(page.name, taken) : page.slug
    const isNew = !server().data.landings?.some((one) => one.id === page.id)
    change(({ landings = [] }) => ({ landings: isNew ? [{ ...page, slug, live: undefined, days: [] }, ...landings] : landings.map((one) => (one.id === page.id ? { ...page, slug: one.slug, live: one.live, days: one.days } : one)) }))
    if (isNew && slug !== page.slug) return { slug }
  },
  async publishLanding(id, on) {
    await wait(500)
    const { landings = [], forms } = server().data
    const page = landings.find((one) => one.id === id)
    if (!page) return { error: "This page is not there any more." }
    const issue = on && landingIssues(page.draft, forms.find((one) => one.id === page.formId))[0]
    if (issue) return { error: issue.text }
    const live = on ? landingLive(page) : undefined
    editLanding(id, () => ({ live }))
    note(on ? "page-published" : "page-hidden", page.name, page.formId)
    return { live }
  },
  async setLandingSlug(id, slug) {
    await wait(400)
    if (server().data.landings?.some((page) => page.slug === slug && page.id !== id)) return { error: "Another page has this link already." }
    editLanding(id, () => ({ slug }))
  },
  async deleteLanding(id) {
    await wait(300)
    const page = server().data.landings?.find((one) => one.id === id)
    change(({ landings = [] }) => ({ landings: landings.filter((one) => one.id !== id) }))
    if (page) note("page-deleted", page.name, page.formId)
  },
  /* It stays in this browser, which has little room. */
  async sendPicture(file) {
    await wait(700)
    if (file.size > 200 * 1024) return { error: "This sample keeps pictures up to 200 KB." }
    if (file.name.includes("fail")) return { error: "It did not arrive. Try again." }
    return new Promise((done) => {
      const reader = new FileReader()
      reader.onload = () => done({ src: String(reader.result) })
      reader.onerror = () => done({ error: "This file can't be read." })
      reader.readAsDataURL(file)
    })
  },
  /* It opens no website. The colours are made up from the letters of the address. */
  async readBrand(address) {
    await wait(1100)
    if (address.includes("fail")) return { error: "We could not open this website. Start from your logo." }
    const word = address.replace(/^www\./, "").split(".")[0]
    const turn = [...word].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 360, 7)
    const paint = (hue: number, strong: number, light: number) => {
      const part = (n: number) => light - strong * Math.min(light, 1 - light) * Math.max(-1, Math.min(((n + hue / 30) % 12) - 3, 9 - ((n + hue / 30) % 12), 1))
      return `#${[0, 8, 4].map((n) => Math.round(part(n) * 255).toString(16).padStart(2, "0")).join("")}`
    }
    return { name: word[0].toUpperCase() + word.slice(1), colours: [paint(turn, 0.62, 0.34), paint((turn + 40) % 360, 0.8, 0.6), paint(turn, 0.3, 0.16)] }
  },

  async addAddress(host) {
    await wait(600)
    if (server().data.addresses?.some((one) => one.host === host)) return { error: "You have this address already." }
    const address: FormAddress = {
      id: newId("address"),
      host,
      ready: false,
      records: [
        { type: "CNAME", name: host, value: "forms.plainui.example" },
        { type: "TXT", name: `_check.${host}`, value: `form-check=${newId("code").replace(/\W/g, "").slice(0, 20)}` },
      ],
    }
    change(({ addresses = [] }) => ({ addresses: [...addresses, address] }))
    return address
  },
  /* Nobody looks at a real domain company. The first look finds one record, and the next one finds the other. */
  async checkAddress(id) {
    await wait(900)
    const address = server().data.addresses?.find((one) => one.id === id)
    if (!address) return { error: "This address is not there any more." }
    const found = address.host.includes("fail") ? 0 : address.records.filter((one) => one.found).length + 1
    const records = address.records.map((one, n) => ({ ...one, found: n < found }))
    const checked: FormAddress = { ...address, records, ready: records.every((one) => one.found), checkedAt: new Date().toISOString() }
    change(({ addresses = [] }) => ({ addresses: addresses.map((one) => (one.id === id ? checked : one)) }))
    return checked
  },
  async deleteAddress(id) {
    await wait(300)
    change(({ addresses = [], forms }) => ({ addresses: addresses.filter((one) => one.id !== id), forms: forms.map((form) => (form.settings.address === id ? { ...form, settings: { ...form.settings, address: undefined } } : form)) }))
  },

  async saveAccount(edit) {
    await wait(300)
    change((data) => ({ account: { ...data.account, ...edit }, members: data.members.map((member) => (member.id === data.account.id && edit.name ? { ...member, name: edit.name } : member)) }))
  },
  async savePreferences(edit) {
    await wait(150)
    change((data) => ({ preferences: { ...data.preferences, ...edit } }))
  },
  async invite(emails, role) {
    await wait(600)
    const members = emails.map((email) => ({ id: newId("member"), name: "", email, role, invited: true }))
    change((data) => ({ members: [...data.members, ...members] }))
    emails.forEach((email) => note("person-invited", email))
    return members
  },
  async setRole(id, role) {
    await wait(250)
    change((data) => ({ members: data.members.map((member) => (member.id === id ? { ...member, role } : member)) }))
    note("person-role", nameOfMember(id))
  },
  async removeMember(id) {
    await wait(400)
    note("person-removed", nameOfMember(id))
    takeOut(id)
  },
  async inviteCode(id) {
    await wait(150)
    return server().data.members.some((one) => one.id === id && one.invited) ? { code: id } : { error: "This invite was used, or taken back." }
  },
  async loadActivity(filter, most) {
    await wait(350)
    const { data, bin = [] } = server()
    /* Nothing about a form that this person can't see. */
    const seen = new Set([...data.forms, ...bin.map((one) => one.form)].filter(sees).map((form) => form.id))
    const all = doingsIn(doingsNow(server()).filter((one) => may().manages || (one.formId ? seen.has(one.formId) : one.kind !== "form-deleted")), filter)
    return { doings: all.slice(0, most), more: all.length > most }
  },
  async loadUsage() {
    await wait(400)
    const { answers, data } = server()
    const today = new Date().toISOString().slice(0, 10)
    const mine = answers.filter((one) => one.finishedAt?.startsWith(today.slice(0, 7)) && !one.spam)
    const { used, limit } = data.usage.answers
    /* Answers that were deleted count too. The sample has no day for them, so they are on the first. */
    const gone = Math.max(0, used - mine.length)
    const days = Array.from({ length: Number(today.slice(8)) }, (_, n) => {
      const date = `${today.slice(0, 8)}${String(n + 1).padStart(2, "0")}`
      return { date, count: mine.filter((one) => one.finishedAt!.startsWith(date)).length + (n ? 0 : gone) }
    })
    const ids = [...new Set(mine.map((one) => one.formId))]
    const forms = ids.map((id) => ({ id, count: mine.filter((one) => one.formId === id).length })).sort((a, b) => b.count - a.count)
    return { days, forms, held: Math.max(0, used - limit), startsOver: afterCycle(new Date(`${today.slice(0, 7)}-01T12:00:00`), "monthly").toLocaleDateString("sv-SE") }
  },
  async changePassword(old) {
    await wait(500)
    if (old === "wrong-password") return "That is not the password you have now."
  },
  async startTwoStep() {
    await wait(300)
    return { secret: "PLAIN SAMP LEKE Y234" }
  },
  async setTwoStep(twoStep, code) {
    await wait(500)
    if (twoStep && !takesCode(code)) return "That code is not right. Wait for the next one, and try again."
    const codes = twoStep ? Array.from({ length: 8 }, spareCode) : []
    const now = server()
    const steps = { ...now.steps }
    delete steps[now.data.account.email]
    write({ ...now, steps: { ...steps, ...(twoStep && { [now.data.account.email]: { spare: codes } }) }, data: { ...now.data, security: { ...now.data.security, twoStep } } })
    note("two-step", twoStep ? "on" : "off")
    if (twoStep) return { codes }
  },
  async endSession(id) {
    await wait(400)
    change((data) => ({ security: { ...data.security, sessions: data.security.sessions.filter((one) => one.id !== id) } }))
  },

  async pay({ plan, cycle, seats, card }, key) {
    await wait(1200)
    const before = paid.get(key)
    if (before) return before
    if (refused(card.number)) return { error: "Your bank refused this card. You were not charged. Try another one." }
    const { billing, usage } = server().data
    const bought = PLANS.find((one) => one.id === plan)
    if (!bought) return { error: "This plan is not there any more." }
    const date = new Date()
    const renews = afterCycle(date, cycle)
    const amount = bought.price[cycle] * seats
    const next = {
      billing: { plan, cycle, amount, renewsAt: renews.toISOString(), card: shownCard(card.number, card.expires), to: billing.to, invoices: [{ id: nextInvoice(billing), date: date.toISOString(), amount, paid: true, lines: [{ text: lineOfPlan(bought, cycle, seats), amount }], to: billTo(), card: wordsOfCard(shownCard(card.number, card.expires)) }, ...billing.invoices] },
      usage: { ...usage, plan: bought.name, seats, answers: { ...usage.answers, limit: PLAN_LIMITS[plan] } },
    }
    change(() => next)
    note("plan-paid", bought.name)
    paid.set(key, next)
    return next
  },
  async changePlan({ plan, cycle, seats, due: seen }, key) {
    await wait(1000)
    const before = paid.get(key)
    if (before) return before
    const { billing, usage, members } = server().data
    const bought = PLANS.find((one) => one.id === plan && one.price.monthly > 0)
    if (!bought || !billing.renewsAt || !billing.card) return { error: "This plan is not there any more." }
    if (bought.perSeat && seats < members.length) return { error: `Take ${members.length} seats or more.` }
    const amount = bought.price[cycle] * seats
    const { starts, credit, due, nextAt } = switchPlan({ amount: billing.amount ?? 0, cycle: billing.cycle, renewsAt: billing.renewsAt }, { amount, cycle })
    if (due !== seen) return { error: "The price has changed.", problem: "price-changed" }
    const next =
      starts === "later"
        ? { billing: { ...billing, ending: undefined, next: { plan, cycle, seats, amount } }, usage }
        : {
            billing: {
              ...billing, plan, cycle, amount, renewsAt: nextAt, ending: undefined, next: undefined,
              invoices: [{ id: nextInvoice(billing), date: new Date().toISOString(), amount: due, paid: true, lines: [{ text: lineOfPlan(bought, cycle, seats), amount }, ...(credit ? [{ text: `Left of ${usage.plan}`, amount: -credit }] : [])], to: billTo(), card: wordsOfCard(billing.card) }, ...billing.invoices],
            },
            usage: { ...usage, plan: bought.name, seats, answers: { ...usage.answers, limit: PLAN_LIMITS[plan] } },
          }
    change(() => next)
    note("plan-changed", bought.name)
    paid.set(key, next)
    return next
  },
  async saveCard({ number, expires }) {
    await wait(700)
    if (refused(number)) return { error: "Your bank refused this card. Try another one." }
    const card = shownCard(number, expires)
    change((data) => ({ billing: { ...data.billing, card } }))
    note("card-changed")
    return { card }
  },
  async cancelPlan(ending, why) {
    await wait(500)
    change((data) => ({ billing: { ...data.billing, ending, next: undefined } }))
    if (!ending) return
    note("plan-cancelled")
    const now = server()
    write({ ...now, left: [why, ...(now.left ?? [])] })
  },
  async saveBillTo(to) {
    await wait(350)
    change((data) => ({ billing: { ...data.billing, to } }))
  },
}

/*
 * Who may call what. Do this on your server for every role and every space: hiding a button stops nobody.
 */
const MANAGES = ["shareSpace", "deleteSpace", "invite", "setRole", "removeMember", "inviteCode", "pay", "changePlan", "saveCard", "cancelPlan", "saveBillTo", "makeKey", "deleteKey", "addAddress", "deleteAddress"]
/* These start with the id of a form, a list of them, or a form. */
const FORMS = ["saveForm", "saveResults", "publishForm", "deleteForms", "restoreForms", "emptyBin", "setSlug", "sendInvites", "sendTestMail", "sendMailAgain", "changeAnswers", "deleteAnswers", "testConnection"]
/* These start with a page, or its id. */
const LANDINGS = ["saveLanding", "publishLanding", "setLandingSlug", "deleteLanding"]
const CHANGES = [...LANDINGS, "saveSpace", "savePreferences", "saveContact", "groupContacts", "deleteContacts", "importContacts", "saveContactGroup", "deleteContactGroup", "saveContactField", "deleteContactField", "saveAutomation", "deleteAutomation", "startRuns", "stopRun", "saveKit", "deleteKit", "connect", "disconnect"]
function refusal(name: string, [about]: unknown[]) {
  const { data, bin = [], signedIn } = server()
  if (!signedIn) return
  const { role, manages, in: access } = may()
  if (MANAGES.includes(name) && !manages) return "Only an admin can do this."
  if ((CHANGES.includes(name) || FORMS.includes(name)) && role === "viewer") return "You can look here, and not change anything. Ask an admin."
  /* Someone can make a space, and only an admin gives one another name. */
  if (name === "saveSpace" && !manages && data.spaces.some((one) => one.id === (about as { id: string }).id)) return "Only an admin can do this."
  const all = [...data.forms, ...bin.map((one) => one.form)]
  if (LANDINGS.includes(name)) {
    const kept = data.landings?.find((one) => one.id === (typeof about === "string" ? about : (about as FormLanding).id))
    /* The form it has, and the one it gets. */
    const ids = [kept?.formId, name === "saveLanding" ? (about as FormLanding).formId : undefined].filter((id) => id !== undefined)
    const open = ids.every((id) => {
      const form = all.find((one) => one.id === id)
      return form ? access(data.spaces.find((one) => one.id === form.spaceId)) === "edit" : manages
    })
    return open ? undefined : "You can't change this page. Ask an admin."
  }
  if (!FORMS.includes(name)) return
  const kept = (typeof about === "string" ? [about] : Array.isArray(about) ? about : [(about as FormRecord).id]).flatMap((id) => all.find((one) => one.id === id) ?? [])
  /* Where it is now, and where it goes. */
  const spaces = [...kept, ...(name === "saveForm" ? [about as FormRecord] : [])].map((form) => data.spaces.find((one) => one.id === form.spaceId))
  if (spaces.some((space) => access(space) !== "edit")) return "You can look at this form, and not change it. Ask an admin."
}

export const sampleApi = new Proxy(answers, {
  get: (all, name: keyof ParleyApi) =>
    /* What it does not have is still not there, and `watch` answers at once. */
    name === "watch" || !all[name] ? all[name] : async (...given: unknown[]) => {
      const why = refusal(name, given)
      return why ? { error: why } : (all[name] as (...given: unknown[]) => unknown).apply(all, given)
    },
})

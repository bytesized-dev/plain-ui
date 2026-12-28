"use client"

import * as React from "react"

import { problemIn } from "@/lib/block-hooks"
import { newId } from "@/lib/block-utils"
import { emptyContent, freeSlug, START_SETTINGS, type FormAnswer, type FormContent, type FormMailKind, type FormRecord, type FormReport, type FormSentMail, type FormSettings, type FormSource } from "@/lib/form-model"
import type { FormAutomation, FormRun } from "@/lib/form-automation"
import { changePerson, type FormContact, type FormContactEvent, type FormContactField, type FormContactGroup, type FormPerson } from "@/lib/form-contacts"
import type { FormKit } from "@/lib/form-kit"
import { copyLanding, countLandings, type FormLanding } from "@/lib/form-landing"
import type { FormComment, FormVersion } from "@/lib/form-review"
import { countAnswers } from "@/lib/form-share"
import { mayOf, type FormSpacePerson } from "@/lib/form-team"
import { check } from "@/lib/product-tools"
import type { ParleyApi, ParleyContacts, ParleyData, ParleyPreferences, ParleyResults, ParleySpace } from "@/components/parley/app/api"
import { themeOf } from "@/components/parley/app/themes"
import type { ParleyCard } from "@/components/parley/blocks/card"
import type { ParleyBillTo } from "@/components/parley/blocks/bill-to"
import type { ParleyOrder } from "@/components/parley/blocks/checkout"
import type { ParleyLeaving } from "@/components/parley/blocks/plan-cancel"
import type { ParleyPlanOrder } from "@/components/parley/blocks/plan-change"
import type { ParleyMember, ParleyRole } from "@/components/parley/blocks/members"
import { toast } from "@/components/ui/toast"

export type ParleySaving = "saved" | "saving" | "failed"

type State = {
  /** The first load is done. Until then nobody knows who is signed in. */
  ready: boolean
  /** The first load failed. */
  failed: boolean
  data: ParleyData | null
  /** The answers of the forms that were opened. */
  answers: Record<string, FormAnswer[] | "failed" | undefined>
  /** The emails that went out, of the forms where someone looked. */
  mails: Record<string, FormSentMail[] | "failed" | undefined>
  /** What the team said about the forms that were opened. */
  comments: Record<string, FormComment[] | "failed" | undefined>
  /** What went out before, of the forms where someone looked. */
  versions: Record<string, FormVersion[] | "failed" | undefined>
  /** The people, once someone looked at them. */
  contacts?: ParleyContacts | "failed"
  /** What happened between you and the people whose page was opened. */
  people: Record<string, FormContactEvent[] | "failed" | undefined>
  /** What happens by itself, once someone looked at it. */
  automations?: FormAutomation[] | "failed"
  /** Who went through each automation that was opened. */
  runs: Record<string, FormRun[] | "failed" | undefined>
  /** How the last change to a form or an automation is doing. */
  saving: Record<string, ParleySaving | undefined>
}

const EMPTY: State = { ready: false, failed: false, data: null, answers: {}, mails: {}, comments: {}, versions: {}, contacts: undefined, people: {}, automations: undefined, runs: {}, saving: {} }
const STEPS = 100

/** What the server counts for a link. The rest of it is yours to change. */
const counts = (source?: FormSource) => source && { views: source.views, answers: source.answers }

const isBag = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)
const isList = (value: unknown): value is { id: string }[] => Array.isArray(value) && value.every((one) => isBag(one) && typeof one.id === "string")
const isSame = (a: unknown, b: unknown) => Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b)

/** Undoes one change, from `before` to `after`, in what there is now. Whatever else changed since then stays. */
export function takeBack<T>(now: T, before: T, after: T): T {
  if (isSame(before, after)) return now
  if (isSame(now, after)) return before
  if (isList(now) && isList(before) && isList(after)) {
    const find = (list: { id: string }[], id: string) => list.find((one) => one.id === id)
    const kept = now.flatMap((one) => {
      const [was, became] = [find(before, one.id), find(after, one.id)]
      return !became ? [one] : was ? [takeBack(one, was, became)] : []
    })
    return [...kept, ...before.filter((one) => !find(after, one.id) && !find(now, one.id))] as T
  }
  if (isBag(now) && isBag(before) && isBag(after)) {
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])]
    return { ...now, ...Object.fromEntries(keys.map((key) => [key, takeBack(now[key], before[key], after[key])])) }
  }
  return now
}

/** Long and by chance, so nobody finds a report by guessing. */
export const reportSlug = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => (n % 36).toString(36)).join("")
/** The report of a form, or the one it starts with. */
export const reportOfForm = (form: FormRecord): FormReport => form.report ?? { on: false, slug: reportSlug(), title: form.name, text: "", numbers: true, texts: false, hide: [] }

/*
 * What the pages share. It lives outside React, so a change goes on being saved
 * while you look at another page. Everything goes through the ParleyApi.
 */
function createStore(api: ParleyApi) {
  let state = EMPTY
  const listeners = new Set<() => void>()
  /* What was there before each change to a form, for undo. */
  const history = new Map<string, { past: FormContent[]; future: FormContent[]; at: number; key: string }>()
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  /* Saves of one form go one after the other, so an old one never lands last. */
  const queue = new Map<string, Promise<unknown>>()
  /* What changed about how answers are shown, and is not saved yet. It goes out without the rest of the form. */
  const results = new Map<string, ParleyResults>()
  /* The draft of each form that the server has. */
  const sent = new Map<string, FormContent>()

  function set(next: Partial<State>) {
    state = { ...state, ...next }
    listeners.forEach((listener) => listener())
  }
  function edit(change: (data: ParleyData) => Partial<ParleyData>) {
    if (state.data) set({ data: { ...state.data, ...change(state.data) } })
  }
  const formOf = (id: string) => state.data?.forms.find((form) => form.id === id)
  const editForm = (id: string, change: Partial<FormRecord>) => edit((data) => ({ forms: data.forms.map((form) => (form.id === id ? { ...form, ...change } : form)) }))
  const mark = (id: string, saving: ParleySaving) => set({ saving: { ...state.saving, [id]: saving } })

  const automationOf = (id: string) => (Array.isArray(state.automations) ? state.automations.find((one) => one.id === id) : undefined)
  const editAutomations = (change: (now: FormAutomation[]) => FormAutomation[]) => Array.isArray(state.automations) && set({ automations: change(state.automations) })

  const landingOf = (id: string) => state.data?.landings?.find((one) => one.id === id)
  const editLanding = (id: string, change: Partial<FormLanding>) => edit(({ landings = [] }) => ({ landings: landings.map((one) => (one.id === id ? { ...one, ...change } : one)) }))

  function keep(id: string): Promise<boolean> {
    clearTimeout(timers.get(id))
    timers.delete(id)
    const run = (queue.get(id) ?? Promise.resolve()).then(async () => {
      const automation = automationOf(id)
      if (automation) {
        const problem = await Promise.resolve(api.saveAutomation(automation)).then(problemIn, () => "failed")
        /* A list that was asked for before this is an old one. */
        turn++
        if (!timers.has(id)) mark(id, problem ? "failed" : "saved")
        return !problem
      }
      const kit = state.data?.kits?.find((one) => one.id === id)
      if (kit) {
        const problem = await Promise.resolve(api.saveKit(kit)).then(problemIn, () => "failed")
        if (!timers.has(id)) mark(id, problem ? "failed" : "saved")
        return !problem
      }
      const page = landingOf(id)
      if (page) {
        const problem = await Promise.resolve(api.saveLanding(page)).then(problemIn, () => "failed")
        if (!timers.has(id)) mark(id, problem ? "failed" : "saved")
        return !problem
      }
      const form = formOf(id)
      if (!form) return true
      const change = results.get(id)
      const missed = change && (await Promise.resolve(api.saveResults(id, change)).then(problemIn, () => "failed"))
      if (!missed && results.get(id) === change) results.delete(id)
      const problem = missed || (await Promise.resolve(api.saveForm(form)).then(problemIn, () => "failed"))
      if (!problem) sent.set(id, form.draft)
      /* A newer change is waiting, and it says how it went. */
      if (!timers.has(id)) mark(id, problem ? "failed" : "saved")
      return !problem
    })
    queue.set(id, run)
    return run
  }
  function later(id: string) {
    mark(id, "saving")
    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => void keep(id), 700))
  }

  /** Deletes something that is saved while someone works on it. */
  async function remove(id: string, call: () => Promise<unknown>) {
    /* A save that comes in after it would bring it back. */
    const waiting = timers.has(id)
    clearTimeout(timers.get(id))
    timers.delete(id)
    await queue.get(id)
    const answer = await check(call()).catch(() => ({ error: "It was not deleted. Try again." }))
    /* It is still there, and so is the last change. */
    if (problemIn(answer) && waiting) later(id)
    return answer
  }

  async function load() {
    set({ failed: false })
    try {
      set({ ready: true, data: await api.load() })
    } catch {
      set({ ready: true, failed: true })
    }
  }

  /* An answer that comes after the one to a later question is old. After signing out, every one is. */
  let asks = 0
  let gone = 0
  const newest = new Map<string, number>()
  function ask(name: string) {
    const mine = ++asks
    return () => mine > gone && mine > (newest.get(name) ?? 0) && !!newest.set(name, mine)
  }

  const reads = {
    answers: loadAnswers,
    mails: loadMails,
    comments: (id: string) => loadAbout("comments", id),
    versions: (id: string) => loadAbout("versions", id),
    contacts: loadContacts,
    people: loadPerson,
    automations: loadAutomations,
    runs: loadRuns,
  }
  /* The lists on the page that is open, and how many parts of it show each. */
  const shown = new Map<string, { read: () => Promise<void>; by: number }>()
  /** Reads a list now, and again when something came in from outside. Answers how to stop. */
  function show(list: keyof typeof reads, id = "") {
    const name = `${list}/${id}`
    const one = shown.get(name) ?? { read: () => reads[list](id), by: 0 }
    shown.set(name, one)
    one.by++
    void one.read()
    return () => {
      if (!--one.by) shown.delete(name)
    }
  }

  let reading = false
  let more = false
  /** Reads what came in from outside, one time after the other. What comes in during one is read by the next. */
  async function refresh() {
    more = true
    if (reading) return
    reading = true
    while (more) {
      more = false
      /* A question that nobody answers does not hold up the next one for ever. */
      await Promise.race([readAll().catch(() => {}), new Promise((go) => setTimeout(go, 20_000))])
    }
    reading = false
  }
  /** What someone is working on stays. A list on no open page is read when its page opens. */
  async function readAll() {
    if (!state.data) return
    const mine = new Set(results.keys())
    const isNew = ask("all")
    const data = await api.load().catch(() => null)
    if (!data || !state.data || !isNew()) return
    edit((now) => ({
      usage: data.usage,
      spaces: data.spaces,
      members: data.members,
      landings: now.landings?.map((page) => ({ ...page, days: data.landings?.find((one) => one.id === page.id)?.days ?? page.days })),
      forms: now.forms.map((form) => {
        const fresh = data.forms.find((one) => one.id === form.id)
        return fresh ? { ...form, ...(!mine.has(form.id) && !results.has(form.id) && { saved: fresh.saved, columns: fresh.columns, report: fresh.report }), views: fresh.views, answers: fresh.answers, invites: fresh.invites, sources: form.sources?.map((one) => ({ ...one, ...counts(fresh.sources?.find((other) => other.id === one.id)) })), connections: form.connections.map((one) => ({ ...one, log: fresh.connections.find((other) => other.id === one.id)?.log ?? one.log })) } : form
      }),
    }))
    await Promise.all([...shown.values()].map((one) => one.read()))
  }

  async function loadAnswers(id: string) {
    const isNew = ask(`answers/${id}`)
    try {
      const answers = await api.loadAnswers(id)
      if (isNew()) set({ answers: { ...state.answers, [id]: answers } })
    } catch {
      if (!Array.isArray(state.answers[id])) set({ answers: { ...state.answers, [id]: "failed" } })
    }
  }

  async function loadMails(id: string) {
    if (state.mails[id] === "failed") set({ mails: { ...state.mails, [id]: undefined } })
    const isNew = ask(`mails/${id}`)
    try {
      const mails = await api.loadMails(id)
      if (isNew()) set({ mails: { ...state.mails, [id]: mails } })
    } catch {
      if (!Array.isArray(state.mails[id])) set({ mails: { ...state.mails, [id]: "failed" } })
    }
  }

  /* How often the contacts changed here. A list that was asked for before a change is old, so it is asked for again. */
  let turn = 0
  async function loadContacts() {
    if (state.contacts === "failed") set({ contacts: undefined })
    const mine = turn
    const isNew = ask("contacts")
    try {
      const contacts = await api.loadContacts()
      if (!state.data || !isNew()) return
      if (mine !== turn) return loadContacts()
      set({ contacts })
    } catch {
      if (!state.contacts) set({ contacts: "failed" })
    }
  }
  /** Reads what belongs to one form: its comments, or its versions. */
  async function loadAbout(what: "comments" | "versions", id: string): Promise<void> {
    const put = (value: FormComment[] | FormVersion[] | "failed" | undefined) => set({ [what]: { ...state[what], [id]: value } })
    if (state[what][id] === "failed") put(undefined)
    const mine = turn
    const isNew = ask(`${what}/${id}`)
    try {
      const found = await (what === "comments" ? api.loadComments(id) : api.loadVersions(id))
      if (!state.data || !isNew()) return
      if (mine !== turn) return loadAbout(what, id)
      put(found)
    } catch {
      if (!Array.isArray(state[what][id])) put("failed")
    }
  }
  /** Shows a change to the comments once the server has it. */
  function editComments(id: string, change: (now: FormComment[]) => FormComment[]) {
    turn++
    const now = state.comments[id]
    if (Array.isArray(now)) set({ comments: { ...state.comments, [id]: change(now) } })
  }
  /** Shows a change to the contacts once the server has it. */
  async function saveContacts(call: Promise<unknown>, change: (now: ParleyContacts) => Partial<ParleyContacts>) {
    const answer = await check(call)
    if (problemIn(answer)) return answer
    turn++
    const now = state.contacts
    if (now && now !== "failed") set({ contacts: { ...now, ...change(now) } })
  }
  async function loadPerson(id: string) {
    if (state.people[id] === "failed") set({ people: { ...state.people, [id]: undefined } })
    const isNew = ask(`people/${id}`)
    try {
      const events = await api.loadPerson(id)
      if (!state.data || !isNew()) return
      set({ people: { ...state.people, [id]: events } })
    } catch {
      if (!Array.isArray(state.people[id])) set({ people: { ...state.people, [id]: "failed" } })
    }
  }

  /** What is being changed here stays. Only its numbers are new. */
  async function loadAutomations() {
    if (state.automations === "failed") set({ automations: undefined })
    const mine = turn
    const isNew = ask("automations")
    try {
      const automations = await api.loadAutomations()
      if (!state.data || !isNew()) return
      if (mine !== turn) return loadAutomations()
      set({
        automations: automations.map((fresh) => {
          const here = automationOf(fresh.id)
          return here && state.saving[fresh.id] && state.saving[fresh.id] !== "saved" ? { ...here, started: fresh.started, going: fresh.going } : fresh
        }),
      })
    } catch {
      if (!state.automations) set({ automations: "failed" })
    }
  }
  async function loadRuns(id: string) {
    if (state.runs[id] === "failed") set({ runs: { ...state.runs, [id]: undefined } })
    const isNew = ask(`runs/${id}`)
    try {
      const runs = await api.loadRuns(id)
      if (state.data && isNew()) set({ runs: { ...state.runs, [id]: runs } })
    } catch {
      if (!Array.isArray(state.runs[id])) set({ runs: { ...state.runs, [id]: "failed" } })
    }
  }

  function stopAll() {
    timers.forEach(clearTimeout)
    timers.clear()
    history.clear()
    results.clear()
    newest.clear()
    gone = asks
  }

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    load,
    refresh,
    show,
    loadAnswers,
    loadMails,
    loadComments: (id: string) => loadAbout("comments", id),
    loadVersions: (id: string) => loadAbout("versions", id),
    loadContacts,
    loadPerson,
    loadAutomations,
    loadRuns,
    api,

    /** Adds a form, and answers its id once it is saved. */
    async addForm(name: string, content?: Partial<FormContent>, spaceId?: string) {
      const { data } = state
      if (!data) return { error: "You are signed out. Sign in and try again." }
      const may = mayOf(data.members, data.account.id)
      const into = data.spaces.find((one) => may.in(one) === "edit" && (!spaceId || one.id === spaceId))
      if (!into) return { error: "You can't make forms here. Ask an admin to let you into a space." }
      const now = new Date().toISOString()
      const draft = { ...emptyContent(), theme: themeOf(data.preferences.theme, data.kits), language: data.preferences.language, ...content }
      const form: FormRecord = {
        id: newId("form"), name, spaceId: into.id, createdAt: now, updatedAt: now, slug: freeSlug(name, data.forms.map((one) => one.slug)), draft,
        settings: { ...START_SETTINGS, notify: data.preferences.notifyAnswers }, invites: [], connections: [], views: 0, answers: 0,
      }
      const problem = await check(api.saveForm(form))
      if (problemIn(problem)) return { error: problemIn(problem) }
      if (typeof problem === "object" && "slug" in problem) form.slug = problem.slug
      edit(({ forms }) => ({ forms: [form, ...forms] }))
      return { id: form.id }
    },
    async copyForm(id: string) {
      const form = formOf(id)
      return form && this.addForm(`${form.name}, copy`, structuredClone(form.draft), form.spaceId)
    },
    /**
     * Changes what a form asks. It shows at once, is saved a moment later, and
     * can be undone. Changes with the same `key` right after each other are one
     * step, so undo takes back a text and not its last letter.
     */
    changeDraft(id: string, change: FormContent | ((now: FormContent) => FormContent), key = "") {
      const form = formOf(id)
      const draft = form && typeof change === "function" ? change(form.draft) : (change as FormContent)
      if (!form || form.draft === draft) return
      const steps = history.get(id) ?? { past: [], future: [], at: 0, key: "" }
      const same = key && key === steps.key && Date.now() - steps.at < 1500
      history.set(id, { past: same ? steps.past : [...steps.past, form.draft].slice(-STEPS), future: [], at: Date.now(), key })
      editForm(id, { draft, updatedAt: new Date().toISOString() })
      later(id)
    },
    canUndo: (id: string) => ({ undo: !!history.get(id)?.past.length, redo: !!history.get(id)?.future.length }),
    travel(id: string, way: "undo" | "redo") {
      const form = formOf(id)
      const steps = history.get(id)
      const to = way === "undo" ? steps?.past.at(-1) : steps?.future[0]
      if (!form || !steps || !to) return
      history.set(id, way === "undo" ? { past: steps.past.slice(0, -1), future: [form.draft, ...steps.future], at: 0, key: "" } : { past: [...steps.past, form.draft], future: steps.future.slice(1), at: 0, key: "" })
      editForm(id, { draft: to, updatedAt: new Date().toISOString() })
      later(id)
    },
    keep,
    /** Changes the name, the space, the settings or the connections. It goes back when it was not saved. */
    async changeForm(id: string, change: Pick<Partial<FormRecord>, "name" | "spaceId" | "settings" | "sources" | "connections">) {
      const before = formOf(id)
      if (!before) return
      editForm(id, change)
      if (await keep(id)) return
      const now = formOf(id)
      if (now) editForm(id, Object.fromEntries((Object.keys(change) as (keyof typeof change)[]).map((key) => [key, takeBack(now[key], before[key], change[key])])))
      return { error: "It was not saved. Try again." }
    },
    /** Changes how the answers are shown. It goes back when it was not saved. */
    async changeResults(id: string, change: ParleyResults) {
      const before = formOf(id)
      if (!before) return
      editForm(id, change)
      results.set(id, { ...results.get(id), ...change })
      if (await keep(id)) return
      const waiting = Object.entries(results.get(id) ?? {}).filter(([key]) => !(key in change))
      if (waiting.length) results.set(id, Object.fromEntries(waiting))
      else results.delete(id)
      const now = formOf(id)
      if (now) editForm(id, Object.fromEntries((Object.keys(change) as (keyof ParleyResults)[]).map((key) => [key, takeBack(now[key], before[key], change[key])])))
      return { error: "It was not saved. Try again." }
    },
    /** Changes the report for others while someone types in it. It is saved a moment later. */
    changeReport(id: string, change: Partial<FormReport>) {
      const form = formOf(id)
      if (!form) return
      const report = { ...reportOfForm(form), ...change }
      editForm(id, { report })
      results.set(id, { ...results.get(id), report })
      later(id)
    },
    /** Changes the settings while someone types in them, such as what an email says. They are saved a moment later. */
    typeSettings(id: string, change: Partial<FormSettings>) {
      const form = formOf(id)
      if (!form) return
      editForm(id, { settings: { ...form.settings, ...change } })
      later(id)
    },
    async sendTestMail(id: string, kind: FormMailKind, to: string) {
      if (!(await keep(id))) return { error: "Your last change was not saved. Try again." }
      const answer = await api.sendTestMail(id, kind, to)
      if ("error" in answer) return answer
      const now = state.mails[id]
      if (Array.isArray(now)) set({ mails: { ...state.mails, [id]: [answer, ...now] } })
      if (answer.state === "failed") return { error: answer.why ?? "It did not arrive." }
    },
    async sendMailAgain(id: string, mail: string) {
      const answer = await api.sendMailAgain(id, mail)
      if ("error" in answer) return answer
      const now = state.mails[id]
      if (Array.isArray(now)) set({ mails: { ...state.mails, [id]: now.map((one) => (one.id === mail ? answer : one)) } })
      if (answer.state === "failed") return { error: answer.why ?? "It did not arrive again." }
    },
    async publish(id: string) {
      if (!(await keep(id))) return { error: "Your last change was not saved. Try again." }
      /* A save made meanwhile waits for this one, so what goes out is the draft that the server has now. */
      const run = (queue.get(id) ?? Promise.resolve()).then(async () => ({ live: sent.get(id), answer: await api.publishForm(id) }))
      queue.set(id, run.catch(() => {}))
      const { live, answer } = await run
      if ("error" in answer) return answer
      editForm(id, { live, publishedAt: answer.publishedAt })
      turn++
      if (state.versions[id]) void loadAbout("versions", id)
    },
    async nameVersion(id: string, version: string, note: string) {
      const answer = await check(api.nameVersion(version, note))
      if (problemIn(answer)) return answer
      turn++
      const now = state.versions[id]
      if (Array.isArray(now)) set({ versions: { ...state.versions, [id]: now.map((one) => (one.id === version ? { ...one, note: note || undefined } : one)) } })
    },
    async addComment(id: string, about: string, text: string) {
      const answer = await api.addComment(id, about, text)
      if ("error" in answer) return answer
      editComments(id, (all) => [answer, ...all.filter((one) => one.id !== answer.id)])
    },
    async replyComment(id: string, comment: string, text: string) {
      const answer = await api.replyComment(comment, text)
      if ("error" in answer) return answer
      editComments(id, (all) => all.map((one) => (one.id === comment ? answer : one)))
    },
    async closeComment(id: string, comment: string, done: boolean) {
      const answer = await check(api.closeComment(comment, done))
      if (problemIn(answer)) return answer
      editComments(id, (all) => all.map((one) => (one.id === comment ? { ...one, done } : one)))
    },
    async deleteComment(id: string, comment: string) {
      const answer = await check(api.deleteComment(comment))
      if (problemIn(answer)) return answer
      editComments(id, (all) => all.filter((one) => one.id !== comment))
    },
    /** Puts them in the bin. */
    async deleteForms(ids: string[]) {
      /* What was typed a moment ago goes along into the bin. */
      const saved = await Promise.all(ids.map((id) => (timers.has(id) || state.saving[id] === "failed" ? keep(id) : queue.get(id))))
      if (saved.includes(false)) return { error: "Your last change was not saved. Try again." }
      const answer = await check(api.deleteForms(ids))
      if (problemIn(answer)) return answer
      edit(({ forms }) => ({ forms: forms.filter((form) => !ids.includes(form.id)) }))
    },
    async restoreForms(ids: string[]) {
      const back = await api.restoreForms(ids)
      if (!Array.isArray(back)) return back
      edit(({ forms }) => ({ forms: [...back, ...forms.filter((form) => !back.some((one) => one.id === form.id))] }))
    },
    emptyBin: (ids: string[]) => check(api.emptyBin(ids)),
    async setSlug(id: string, slug: string) {
      const answer = await check(api.setSlug(id, slug))
      if (problemIn(answer)) return answer
      editForm(id, { slug })
    },
    async sendInvites(id: string, emails: string[], note: string) {
      const answer = await api.sendInvites(id, emails, note)
      if (!Array.isArray(answer)) return answer
      editForm(id, { invites: [...answer, ...(formOf(id)?.invites ?? [])] })
      return { sent: answer.length }
    },
    async testConnection(id: string, connection: string, delivery?: string) {
      const answer = await api.testConnection(id, connection, delivery)
      if ("error" in answer) return answer
      editForm(id, { connections: answer.connections })
      const last = answer.connections.find((one) => one.id === connection)?.log.find((one) => !delivery || one.id === delivery)
      if (last && !last.ok) return { error: `It answered: ${last.said}.` }
    },

    async saveSpace(space: Pick<ParleySpace, "id" | "name">) {
      const answer = await check(api.saveSpace(space))
      if (problemIn(answer)) return answer
      edit(({ spaces }) => ({ spaces: spaces.some((one) => one.id === space.id) ? spaces.map((one) => (one.id === space.id ? { ...one, ...space } : one)) : [...spaces, space] }))
    },
    async shareSpace(id: string, people?: FormSpacePerson[]) {
      const answer = await check(api.shareSpace(id, people))
      if (problemIn(answer)) return answer
      edit(({ spaces }) => ({ spaces: spaces.map((one) => (one.id === id ? { ...one, people } : one)) }))
    },
    async deleteSpace(id: string) {
      const answer = await check(api.deleteSpace(id))
      if (problemIn(answer)) return answer
      edit(({ spaces, forms }) => {
        const left = spaces.filter((one) => one.id !== id)
        return { spaces: left, forms: forms.map((form) => (form.spaceId === id ? { ...form, spaceId: left[0].id } : form)) }
      })
    },

    /** Shows at once. Goes back, and says so, when it was not saved. */
    async changeAnswers(id: string, ids: string[], change: Pick<Partial<FormAnswer>, "starred" | "tags" | "spam">) {
      const before = state.answers[id]
      /* A list over all forms can change one of a form that was not opened. */
      if (!Array.isArray(before)) return check(api.changeAnswers(id, ids, change)).catch(() => ({ error: "It was not saved. Try again." }))
      const picked = new Set(ids)
      /* One that is not real is not counted. */
      const moved = change.spam === undefined ? [] : before.filter((one) => picked.has(one.id) && one.finishedAt && !!one.spam !== change.spam)
      const count = (by: 1 | -1) => {
        if (!moved.length) return
        editForm(id, { answers: (formOf(id)?.answers ?? 0) + by * moved.length, sources: countAnswers(formOf(id)?.sources, moved, by) })
        edit(({ landings }) => ({ landings: countLandings(landings, moved, by) }))
      }
      count(change.spam ? -1 : 1)
      const after = before.map((answer) => (picked.has(answer.id) ? { ...answer, ...change } : answer))
      set({ answers: { ...state.answers, [id]: after } })
      const problem = await api.changeAnswers(id, ids, change).then(problemIn, () => "It was not saved. Try again.")
      if (!problem) return
      count(change.spam ? 1 : -1)
      const now = state.answers[id]
      if (Array.isArray(now)) set({ answers: { ...state.answers, [id]: takeBack(now, before, after) } })
      return { error: problem }
    },
    async deleteAnswers(id: string, ids: string[]) {
      const answer = await check(api.deleteAnswers(id, ids))
      if (problemIn(answer)) return answer
      const now = state.answers[id]
      if (!Array.isArray(now)) return
      const picked = new Set(ids)
      const gone = now.filter((one) => picked.has(one.id) && one.finishedAt && !one.spam)
      set({ answers: { ...state.answers, [id]: now.filter((one) => !picked.has(one.id)) } })
      editForm(id, { answers: (formOf(id)?.answers ?? gone.length) - gone.length, sources: countAnswers(formOf(id)?.sources, gone, -1) })
      edit(({ landings }) => ({ landings: countLandings(landings, gone, -1) }))
    },

    saveContact: (contact: FormContact) => saveContacts(api.saveContact(contact), ({ contacts }) => ({ contacts: contacts.some((one) => one.id === contact.id) ? contacts.map((one) => (one.id === contact.id ? changePerson(one, contact) : one)) : [contact, ...contacts] })),
    groupContacts(ids: string[], group: string, on: boolean) {
      const picked = new Set(ids)
      return saveContacts(api.groupContacts(ids, group, on), ({ contacts }) => ({ contacts: contacts.map((one) => (picked.has(one.id) ? { ...one, groups: [...one.groups.filter((id) => id !== group), ...(on ? [group] : [])] } : one)) }))
    },
    deleteContacts(ids: string[]) {
      const picked = new Set(ids)
      return saveContacts(api.deleteContacts(ids), ({ contacts }) => ({ contacts: contacts.filter((one) => !picked.has(one.id)) }))
    },
    async importContacts(people: FormPerson[], more: { group?: string; over: boolean }) {
      const answer = await api.importContacts(people, more)
      if ("error" in answer) return answer
      turn++
      await loadContacts()
      return answer
    },
    saveContactGroup: (group: FormContactGroup) => saveContacts(api.saveContactGroup(group), ({ groups }) => ({ groups: groups.some((one) => one.id === group.id) ? groups.map((one) => (one.id === group.id ? group : one)) : [...groups, group] })),
    deleteContactGroup: (id: string) => saveContacts(api.deleteContactGroup(id), ({ groups, contacts }) => ({ groups: groups.filter((one) => one.id !== id), contacts: contacts.map((one) => ({ ...one, groups: one.groups.filter((group) => group !== id) })) })),
    saveContactField: (field: FormContactField) => saveContacts(api.saveContactField(field), ({ fields }) => ({ fields: fields.some((one) => one.id === field.id) ? fields.map((one) => (one.id === field.id ? field : one)) : [...fields, field] })),
    deleteContactField: (id: string) => saveContacts(api.deleteContactField(id), ({ fields, contacts }) => ({ fields: fields.filter((one) => one.id !== id), contacts: contacts.map((one) => ({ ...one, fields: Object.fromEntries(Object.entries(one.fields).filter(([key]) => key !== id)) })) })),

    async addAutomation(automation: FormAutomation) {
      const answer = await check(api.saveAutomation(automation))
      if (problemIn(answer)) return answer
      turn++
      set({ automations: [automation, ...(Array.isArray(state.automations) ? state.automations : [])] })
    },
    /** Shows at once, and is saved a moment later. */
    changeAutomation(id: string, change: Partial<FormAutomation>) {
      turn++
      editAutomations((all) => all.map((one) => (one.id === id ? { ...one, ...change, updatedAt: new Date().toISOString() } : one)))
      later(id)
    },
    /** Turns it on or off. It goes back when that was not saved. */
    async turnAutomation(id: string, on: boolean) {
      turn++
      editAutomations((all) => all.map((one) => (one.id === id ? { ...one, on } : one)))
      mark(id, "saving")
      if (await keep(id)) return
      editAutomations((all) => all.map((one) => (one.id === id ? { ...one, on: !on } : one)))
      return { error: "It was not saved. Try again." }
    },
    async deleteAutomation(id: string) {
      const answer = await remove(id, () => api.deleteAutomation(id))
      if (problemIn(answer)) return answer
      turn++
      set({ saving: { ...state.saving, [id]: undefined } })
      editAutomations((all) => all.filter((one) => one.id !== id))
    },
    async addKit(kit: Omit<FormKit, "id" | "updatedAt">) {
      const made: FormKit = { ...kit, id: newId("kit"), updatedAt: new Date().toISOString() }
      const answer = await check(api.saveKit(made))
      if (problemIn(answer)) return { error: problemIn(answer) }
      edit(({ kits = [] }) => ({ kits: [made, ...kits] }))
      return made
    },
    /** Shows at once, and is saved a moment later. */
    changeKit(id: string, change: Partial<Pick<FormKit, "name" | "theme" | "colours">>) {
      edit(({ kits = [] }) => ({ kits: kits.map((one) => (one.id === id ? { ...one, ...change, updatedAt: new Date().toISOString() } : one)) }))
      later(id)
    },
    async deleteKit(id: string) {
      const answer = await remove(id, () => api.deleteKit(id))
      if (problemIn(answer)) return answer
      set({ saving: { ...state.saving, [id]: undefined } })
      edit(({ kits = [], preferences }) => ({ kits: kits.filter((one) => one.id !== id), ...(preferences.theme === id && { preferences: { ...preferences, theme: "plum" } }) }))
    },
    /** Adds a page around a form, and answers it once it is saved. */
    async addLanding({ name, formId, draft, card }: Pick<FormLanding, "name" | "formId" | "draft" | "card">) {
      const now = new Date().toISOString()
      const made: FormLanding = { id: newId("page"), name, formId, draft: copyLanding(draft), card, slug: freeSlug(name, (state.data?.landings ?? []).map((one) => one.slug)), createdAt: now, updatedAt: now, days: [] }
      const answer = await check(api.saveLanding(made))
      if (problemIn(answer)) return { error: problemIn(answer)! }
      if (typeof answer === "object" && "slug" in answer) made.slug = answer.slug
      edit(({ landings = [] }) => ({ landings: [made, ...landings] }))
      return made
    },
    async copyLanding(id: string) {
      const page = landingOf(id)
      return page ? this.addLanding({ ...page, name: `${page.name.slice(0, 74)}, copy` }) : { error: "This page is not there any more." }
    },
    /** Shows at once, and is saved a moment later. */
    changeLanding(id: string, change: Partial<Pick<FormLanding, "name" | "formId" | "draft" | "card">>) {
      editLanding(id, { ...change, updatedAt: new Date().toISOString() })
      later(id)
    },
    async renameLanding(id: string, name: string) {
      const before = landingOf(id)?.name
      editLanding(id, { name })
      if (await keep(id)) return
      editLanding(id, { name: before })
      return { error: "The name was not saved. Try again." }
    },
    async publishLanding(id: string, on: boolean) {
      if (!(await keep(id))) return { error: "Your last change was not saved. Try again." }
      const answer = await api.publishLanding(id, on)
      if ("error" in answer) return answer
      editLanding(id, { live: answer.live })
    },
    async setLandingSlug(id: string, slug: string) {
      const answer = await check(api.setLandingSlug(id, slug))
      if (problemIn(answer)) return answer
      editLanding(id, { slug })
    },
    async deleteLanding(id: string) {
      const answer = await remove(id, () => api.deleteLanding(id))
      if (problemIn(answer)) return answer
      set({ saving: { ...state.saving, [id]: undefined } })
      edit(({ landings = [] }) => ({ landings: landings.filter((one) => one.id !== id) }))
    },
    /** Puts a kit, as it is now, on these forms. Each can undo it, and people see it once it is published. */
    async useKit(id: string, formIds: string[]) {
      const theme = themeOf(id, state.data?.kits)
      formIds.forEach((one) => this.changeDraft(one, (content) => (isSame(content.theme, theme) ? content : { ...content, theme })))
      const saved = await Promise.all(formIds.map(keep))
      if (saved.includes(false)) return { error: "It was not saved everywhere. Try again." }
    },
    async startRuns(id: string, contacts: string[]) {
      if (!(await keep(id))) return { error: "Your last change was not saved. Try again." }
      const answer = await api.startRuns(id, contacts)
      if ("error" in answer) return answer
      await Promise.all([loadRuns(id), loadAutomations()])
      return answer
    },
    async stopRun(id: string, run: string) {
      const answer = await check(api.stopRun(run))
      if (problemIn(answer)) return answer
      await Promise.all([loadRuns(id), loadAutomations()])
    },
    async tryAutomation(id: string, contact: string) {
      if (!(await keep(id))) return { error: "Your last change was not saved. Try again." }
      return api.tryAutomation(id, contact)
    },

    async connect(app: string) {
      const answer = await api.connect(app)
      if ("error" in answer) return answer
      edit((data) => ({ connections: { ...data.connections, [app]: answer.account } }))
    },
    async disconnect(app: string) {
      const answer = await check(api.disconnect(app))
      if (problemIn(answer)) return answer
      edit((data) => ({
        connections: Object.fromEntries(Object.entries(data.connections).filter(([id]) => id !== app)),
        forms: data.forms.map((form) => ({ ...form, connections: form.connections.filter((one) => one.app !== app) })),
      }))
    },
    async makeKey(name: string) {
      const answer = await api.makeKey(name)
      if ("error" in answer) return answer
      edit((data) => ({ keys: [answer.key, ...data.keys] }))
      return { secret: answer.secret }
    },
    async deleteKey(id: string) {
      const answer = await check(api.deleteKey(id))
      if (problemIn(answer)) return answer
      edit((data) => ({ keys: data.keys.filter((key) => key.id !== id) }))
    },

    async addAddress(host: string) {
      const answer = await api.addAddress(host)
      if ("error" in answer) return answer
      edit(({ addresses = [] }) => ({ addresses: [...addresses, answer] }))
    },
    async checkAddress(id: string) {
      const answer = await api.checkAddress(id)
      if ("error" in answer) return answer
      edit(({ addresses = [] }) => ({ addresses: addresses.map((one) => (one.id === id ? answer : one)) }))
    },
    async deleteAddress(id: string) {
      const answer = await check(api.deleteAddress(id))
      if (problemIn(answer)) return answer
      edit(({ addresses = [], forms }) => ({ addresses: addresses.filter((one) => one.id !== id), forms: forms.map((form) => (form.settings.address === id ? { ...form, settings: { ...form.settings, address: undefined } } : form)) }))
    },

    async savePreferences(change: Partial<ParleyPreferences>) {
      const answer = await check(api.savePreferences(change))
      if (problemIn(answer)) return answer
      edit((data) => ({ preferences: { ...data.preferences, ...change } }))
    },
    async saveAccount(change: Partial<ParleyData["account"]>) {
      const answer = await check(api.saveAccount(change))
      if (problemIn(answer)) return answer
      edit((data) => ({ account: { ...data.account, ...change }, members: data.members.map((member) => (member.id === data.account.id && change.name ? { ...member, name: change.name } : member)) }))
    },
    async invite(emails: string[], role: ParleyRole) {
      const answer = await api.invite(emails, role)
      if (!Array.isArray(answer)) return answer
      edit((data) => ({ members: [...data.members, ...answer] }))
    },
    async changeMember(id: string, call: Promise<unknown>, change: (member: ParleyMember) => ParleyMember | null) {
      const answer = await check(call)
      if (problemIn(answer)) return answer
      edit((data) => {
        const members = data.members.flatMap((member) => (member.id === id ? (change(member) ?? []) : member))
        const here = members.some((member) => member.id === id)
        return { members, ...(!here && { spaces: data.spaces.map((space) => ({ ...space, people: space.people?.filter((one) => one.id !== id) })) }) }
      })
    },
    changePassword: (old: string, next: string) => check(api.changePassword(old, next)),
    startTwoStep: () => api.startTwoStep(),
    async setTwoStep(on: boolean, code?: string) {
      const answer = await check(api.setTwoStep(on, code))
      if (problemIn(answer)) return answer
      edit((data) => ({ security: { ...data.security, twoStep: on } }))
      return answer
    },
    async endSession(id: string) {
      const answer = await check(api.endSession(id))
      if (problemIn(answer)) return answer
      edit((data) => ({ security: { ...data.security, sessions: data.security.sessions.filter((one) => one.id !== id) } }))
    },

    async pay(order: ParleyOrder, key: string) {
      const answer = await api.pay(order, key)
      if ("error" in answer) return answer
      edit(() => answer)
    },
    async saveCard(card: ParleyCard) {
      const answer = await api.saveCard(card)
      if ("error" in answer) return answer
      edit((data) => ({ billing: { ...data.billing, card: answer.card } }))
    },
    async changePlan(order: ParleyPlanOrder, key: string) {
      const answer = await api.changePlan(order, key)
      if ("error" in answer) return answer
      edit(() => answer)
    },
    async cancelPlan(ending: boolean, why?: ParleyLeaving) {
      const answer = await check(api.cancelPlan(ending, why))
      if (problemIn(answer)) return answer
      edit((data) => ({ billing: { ...data.billing, ending, next: undefined } }))
    },
    async saveBillTo(to: ParleyBillTo) {
      const answer = await check(api.saveBillTo(to))
      if (problemIn(answer)) return answer
      edit((data) => ({ billing: { ...data.billing, to } }))
    },
    /** Says yes to an invite. What it belongs to is another workspace, so everything is read again. */
    async join(code: string, who: { name: string; password: string }) {
      const answer = await check(api.joinWorkspace(code, who))
      if (problemIn(answer)) return answer
      stopAll()
      set({ ...EMPTY, ready: false })
      /* They are in. When this does not load, the app offers to try again. */
      await load()
    },

    /** Saves what is not saved yet first. Says so when something did not work. */
    async signOut(anyway = false) {
      const open = Object.keys(state.saving).filter((id) => state.saving[id] && state.saving[id] !== "saved")
      if (!anyway && (await Promise.all(open.map(keep))).includes(false)) {
        toast.error("Your last changes to a form are not saved. Check your connection, and try again.", { action: { label: "Sign out anyway", onClick: () => void this.signOut(true) } })
        return
      }
      const problem = await this.leave(api.signOut()).then(problemIn, () => "You are still signed in. Try again.")
      if (problem) toast.error(problem)
    },
    async leave(call: Promise<unknown>) {
      const answer = await check(call)
      if (problemIn(answer)) return answer
      stopAll()
      set({ ...EMPTY, ready: true })
    },
  }
}

type ParleyStore = ReturnType<typeof createStore>
const StoreContext = React.createContext<ParleyStore | null>(null)

function ParleyProvider({ api, children }: { api: ParleyApi; children: React.ReactNode }) {
  const [store] = React.useState(() => createStore(api))
  React.useEffect(() => {
    if (!store.get().ready) void store.load()
    /* Nobody looks at a hidden tab, so it reads once when they are back. */
    let late = false
    function look() {
      late = document.visibilityState === "hidden"
      if (!late) void store.refresh()
    }
    const back = () => late && look()
    const stop = api.watch?.(look)
    document.addEventListener("visibilitychange", back)
    /* A change that is not saved yet asks before the page closes, and is sent right away. */
    function leaving(event: BeforeUnloadEvent) {
      const waiting = Object.entries(store.get().saving).filter(([, saving]) => saving && saving !== "saved")
      if (!waiting.length) return
      waiting.forEach(([id]) => void store.keep(id))
      event.preventDefault()
    }
    window.addEventListener("beforeunload", leaving)
    return () => {
      stop?.()
      document.removeEventListener("visibilitychange", back)
      window.removeEventListener("beforeunload", leaving)
    }
  }, [api, store])
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

/** What the app knows now, and what it can do. */
function useParley() {
  const store = React.useContext(StoreContext)
  if (!store) throw new Error("useParley goes inside ParleyProvider.")
  const state = React.useSyncExternalStore(store.subscribe, store.get, () => EMPTY)
  return { ...state, store }
}

export { createStore, ParleyProvider, useParley }

const DAY = 86_400_000

/* What a workspace with several people and a paid plan needs to work out: who sees a space, what someone did, what another plan costs today, and how the month goes. */

/* ---- Who sees a space ---- */

export type FormAccess = "edit" | "look"
/** Someone who was let into a space, by the id of the member. */
export type FormSpacePerson = { id: string; access: FormAccess }
type Member = { id: string; role: "owner" | "admin" | "member" | "viewer" }

/**
 * What someone may do in a space, or nothing when they can't see it. Without `people` everyone can see it. The owner and
 * the admins see every space, and a viewer never changes anything. Look at this on your server too, for every form.
 */
export function accessTo(people: FormSpacePerson[] | undefined, { id, role }: Member): FormAccess | undefined {
  if (role === "owner" || role === "admin") return "edit"
  const mine = people ? people.find((one) => one.id === id)?.access : "edit"
  return mine && role === "viewer" ? "look" : mine
}

/** What this person can do in this workspace. Someone who is not on the list has it to themselves. */
export function mayOf(members: Member[], id: string) {
  const me = members.find((one) => one.id === id) ?? { id, role: "owner" as const }
  return {
    role: me.role,
    /** People, money, access keys, and who sees a space. */
    manages: me.role === "owner" || me.role === "admin",
    in: (space?: { people?: FormSpacePerson[] }) => space && accessTo(space.people, me),
  }
}

/* ---- What happened ---- */

const DOINGS = {
  "page-published": { group: "forms", says: "published the page" },
  "page-hidden": { group: "forms", says: "took away the page" },
  "page-deleted": { group: "forms", says: "deleted the page" },
  "form-made": { group: "forms", says: "made" },
  "form-published": { group: "forms", says: "published" },
  "form-closed": { group: "forms", says: "closed" },
  "form-binned": { group: "forms", says: "moved to the bin" },
  "form-restored": { group: "forms", says: "brought back" },
  "form-deleted": { group: "forms", says: "deleted for good" },
  "answers-deleted": { group: "forms", says: "deleted answers to" },
  "report-shared": { group: "forms", says: "shared the report of" },
  "space-made": { group: "people", says: "made the space" },
  "access-asked": { group: "people", says: "asked to open" },
  "space-access": { group: "people", says: "changed who sees" },
  "person-invited": { group: "people", says: "invited" },
  "person-joined": { group: "people", says: "joined the workspace" },
  "person-role": { group: "people", says: "changed the role of" },
  "person-removed": { group: "people", says: "removed" },
  "plan-paid": { group: "money", says: "paid for" },
  "plan-changed": { group: "money", says: "changed the plan to" },
  "plan-cancelled": { group: "money", says: "cancelled the plan" },
  "card-changed": { group: "money", says: "changed the card" },
  "key-made": { group: "security", says: "made the key" },
  "key-deleted": { group: "security", says: "deleted the key" },
  "two-step": { group: "security", says: "turned two-step sign in" },
  "signed-in": { group: "security", says: "signed in on" },
} as const

export type FormDoingKind = keyof typeof DOINGS
export type FormDoingGroup = (typeof DOINGS)[FormDoingKind]["group"]
/** One thing that someone did. */
export type FormDoing = { id: string; at: string; /** The id of the member, and their name in case they left. */ who: string; name: string; kind: FormDoingKind; /** What it was done to, such as the name of a form. */ about?: string; formId?: string }
export type FormDoingFilter = { who?: string; group?: FormDoingGroup; /** How many days back. */ days?: number }

export const doingGroup = (kind: FormDoingKind) => DOINGS[kind].group
/** Such as "published". What it was done to comes after it. */
export const sayDoing = (kind: FormDoingKind) => DOINGS[kind].says

/** The newest first, narrowed down. */
export const doingsIn = (all: FormDoing[], { who, group, days }: FormDoingFilter, now = Date.now()) =>
  all.filter((one) => (!who || one.who === who) && (!group || doingGroup(one.kind) === group) && (!days || now - Date.parse(one.at) < days * DAY)).sort((a, b) => b.at.localeCompare(a.at))

/** As a table that a spreadsheet opens. A name that starts like a sum is not run as one. */
export function doingsFile(all: FormDoing[]) {
  const cell = (text: string) => `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`
  return [["When", "Who", "What", "About"], ...all.map((one) => [one.at, one.name, sayDoing(one.kind), one.about ?? ""])].map((row) => row.map(cell).join(",")).join("\r\n")
}

/* ---- Another plan ---- */

type Cycle = "monthly" | "yearly"
export type FormPlanSwitch = {
  /** More to pay starts today. Less starts when the time that is paid for is over. */
  starts: "today" | "later"
  /** What is left of the time that is paid for, in cents. */
  credit: number
  /** What is charged today, in cents. */
  due: number
  /** The day of the next payment. */
  nextAt: string
}

/** The same day in the next month or year, or in the one before. A month without that day ends sooner. */
export function afterCycle(from: Date, cycle: Cycle, back = false) {
  const date = new Date(from)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + (cycle === "yearly" ? 12 : 1) * (back ? -1 : 1))
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()))
  return date
}

/** What it costs to go from one plan to another. Both amounts are for a whole month or year, in cents, for every seat. */
export function switchPlan(from: { amount: number; cycle: Cycle; renewsAt: string }, to: { amount: number; cycle: Cycle }, now = new Date()): FormPlanSwitch {
  const ends = new Date(from.renewsAt)
  const begins = afterCycle(ends, from.cycle, true)
  /* By whole days, so a price that someone looks at does not move while they read. */
  const share = Math.min(1, Math.max(0, Math.ceil((ends.getTime() - now.getTime()) / DAY)) / Math.round((ends.getTime() - begins.getTime()) / DAY))
  /* From a year back to months always waits, so nobody pays for days they have. */
  if (share > 0 && (to.amount <= from.amount || (from.cycle === "yearly" && to.cycle === "monthly"))) return { starts: "later", credit: 0, due: 0, nextAt: from.renewsAt }
  const credit = Math.round(from.amount * share)
  return { starts: "today", credit, due: to.amount - credit, nextAt: afterCycle(now, to.cycle).toISOString() }
}

/* ---- The month ---- */

export type FormUsage = {
  /** Finished answers on each day of this month until today, as yyyy-mm-dd. */
  days: { date: string; count: number }[]
  /** The busiest first. */
  forms: { id: string; count: number }[]
  /** Answers over the limit, which are kept and not shown yet. */
  held: number
  /** The first day of the next month, as yyyy-mm-dd. */
  startsOver: string
}

/** How many answers there will be at the end of the month when it goes on like this. Nothing in the first three days, because that says too little. */
export function forecast(days: { count: number }[], inMonth: number) {
  const used = days.reduce((sum, one) => sum + one.count, 0)
  if (days.length < 4) return
  /* The last week says more than the start of the month. */
  const last = days.slice(-8, -1)
  return Math.round(used + (last.reduce((sum, one) => sum + one.count, 0) / last.length) * (inMonth - days.length))
}

/** The answers of this month that came after the plan was full. They are kept, and shown when the month is over. */
export function heldBack<T extends { finishedAt?: string; spam?: boolean }>(answers: T[], held: number, now = new Date()) {
  if (held <= 0) return new Set<T>()
  const month = now.toISOString().slice(0, 7)
  return new Set(answers.filter((one) => one.finishedAt?.startsWith(month) && !one.spam).sort((a, b) => b.finishedAt!.localeCompare(a.finishedAt!)).slice(0, held))
}

/** Whether the limit is near, or behind. */
export const limitState = (used: number, limit: number) => (used >= limit ? "over" : used >= limit * 0.8 ? "near" : "fine")

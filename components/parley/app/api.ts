import type { Answer } from "@/lib/block-hooks"
import type { FormReportPage, FormTopic } from "@/lib/form-answers"
import type { FormAutomation, FormRun } from "@/lib/form-automation"
import type { FormContact, FormContactEvent, FormContactField, FormContactGroup, FormPerson } from "@/lib/form-contacts"
import type { FormLatestFilter, FormPulse } from "@/lib/form-home"
import type { FormKit } from "@/lib/form-kit"
import type { FormLanding, FormLandingContent, FormLandingLive } from "@/lib/form-landing"
import type { FormComment, FormVersion } from "@/lib/form-review"
import type { FormAddress } from "@/lib/form-share"
import type { FormDoing, FormDoingFilter, FormSpacePerson, FormUsage } from "@/lib/form-team"
import type { FormAnswer, FormContent, FormFile, FormInvite, FormMailKind, FormRecord, FormSentMail, FormTheme, FormValues } from "@/lib/form-model"
import type { ParleyQuestionToUs } from "@/components/parley/blocks/ask-help"
import type { ParleyBillingInfo } from "@/components/parley/blocks/billing"
import type { ParleyBillTo } from "@/components/parley/blocks/bill-to"
import type { ParleyBrandFound } from "@/components/parley/blocks/kit-start"
import type { ParleyReceipt } from "@/components/parley/blocks/form-payment"
import type { ParleyCard } from "@/components/parley/blocks/card"
import type { ParleyOrder } from "@/components/parley/blocks/checkout"
import type { ParleyInvite } from "@/components/parley/blocks/join"
import type { ParleyKey } from "@/components/parley/blocks/keys"
import type { ParleyMember, ParleyRole } from "@/components/parley/blocks/members"
import type { ParleyLeaving } from "@/components/parley/blocks/plan-cancel"
import type { ParleyPlanOrder } from "@/components/parley/blocks/plan-change"
import type { ParleySession } from "@/components/parley/blocks/security"
import type { ParleySecondStep } from "@/components/parley/blocks/two-step"
import type { Provider } from "@/components/blocks/provider-buttons"

export type ParleyAccount = { id: string; name: string; email: string; /** The welcome questions are answered. */ welcomed?: boolean; /** The day they looked at the news last, as yyyy-mm-dd. */ seenNews?: string }

export type ParleyPreferences = {
  /** What they make forms for. */
  uses: string[]
  /** The name on the forms and in the emails. */
  organization: string
  /** Where an answer goes when someone writes back to an email of a form. */
  replyTo: string
  /** The theme or the brand kit a new form starts with, by id. */
  theme: string
  /** The language a new form starts with. */
  language: string
  notifyAnswers: boolean
  weeklyMail: boolean
  newsMail: boolean
}

/** How the answers of a form are shown: saved views, columns, and the report for others. */
export type ParleyResults = Pick<FormRecord, "saved" | "columns" | "report">

/** Forms that belong together. Without `people` everyone in the workspace sees them. */
export type ParleySpace = { id: string; name: string; people?: FormSpacePerson[] }

export type ParleyUsage = {
  plan: string
  /** Finished answers this month, over all forms. */
  answers: { used: number; limit: number }
  seats: number
}

/** The people behind the answers, with the groups and the fields you made for them. */
export type ParleyContacts = { contacts: FormContact[]; groups: FormContactGroup[]; fields: FormContactField[] }

/** The newest answers over all forms. `more`: there are older ones. */
export type ParleyLatestPage = { answers: FormAnswer[]; more: boolean }
/** What people did, the newest first. `more`: there is older. */
export type ParleyDoingsPage = { doings: FormDoing[]; more: boolean }
/** A form in the bin. */
export type ParleyBinnedForm = { form: FormRecord; deletedAt: string }

/** Everything the app shows for one account. The answers of a form come when it is opened. */
export type ParleyData = {
  account: ParleyAccount
  preferences: ParleyPreferences
  spaces: ParleySpace[]
  forms: FormRecord[]
  members: ParleyMember[]
  usage: ParleyUsage
  billing: ParleyBillingInfo
  /** The apps that are joined, by id, with the account each is joined to. */
  connections: Record<string, string>
  keys: ParleyKey[]
  /** Logo, colours and font, for every form. */
  kits?: FormKit[]
  /** Pages of your own around a form. Leave out the ones whose form this person can't see. */
  landings?: FormLanding[]
  /** Web addresses of your own that forms can be on. */
  addresses?: FormAddress[]
  security: { twoStep: boolean; sessions: ParleySession[] }
}

/**
 * What the page behind a link needs. It never gets the draft, the settings or other answers,
 * and it gets the questions only once someone may see them.
 */
export type ParleyOpenForm = {
  formId: string
  name: string
  /** Under the form, on the free plan. */
  badge: boolean
  /** So every page before the form looks and talks like it. */
  look: Pick<FormContent, "language" | "words"> & { theme: FormTheme; /** Every language of the form, with `languagesOf`. */ languages?: string[] }
} & (
  | { state: "open"; content: FormContent }
  /** It needs the password. `wrong`: the one that came with the question was not right. */
  | { state: "locked"; wrong: boolean }
  /** Its first day, as yyyy-mm-dd, has not come. */
  | { state: "soon"; opensAt: string }
  /** This browser sent its one answer. */
  | { state: "said" }
  | { state: "closed"; text: string }
)

/** What the page behind the link of a report needs. The sums are made on the server, so no answer leaves it. */
export type ParleyOpenReport = { page: FormReportPage; /** Who made it. */ by: string; badge: boolean }

/** What the page behind the link of a page needs. `source` goes on the link to the form, so an answer counts for this page. */
export type ParleyOpenLanding = { /** `landingTitle` makes it. */ title: string; content: FormLandingContent; theme: FormTheme; form: { slug: string; name: string }; source: string; badge: boolean }

/** An answer on its way. The same `id` goes with each part, so a part that comes twice counts once. */
export type ParleySending = { id: string; formId: string; startedAt: string; values: FormValues; hidden: Record<string, string>; /** The question someone is on. */ lastId?: string; /** The key of the link they came by. */ source?: string; /** The one they answer in. */ language?: string }

/*
 * All that the app asks of a server. The pages only know this list, so joining
 * your own backend is writing these functions: `sample-api.ts` is an example
 * that answers from the browser.
 *
 * A function that saves answers nothing when it worked. It throws, or answers
 * `{ error: "Say why" }`, when it did not.
 */
export type ParleyApi = {
  /** Who is signed in, with their data. Null when nobody is. Leave out the spaces that `accessTo` says they can't see, and the forms in them: here and in every other list, search and number. Refuse a change to a form that they may only look at, and leave people, money, keys and spaces to who manages. `mayOf` says it, and `sample-api.ts` shows it. */
  load(): Promise<ParleyData | null>
  /** Answers `secondStep` when the password is right and a code is still needed. They are not in before `giveCode` said yes. */
  logIn(email: string, password: string): Promise<Answer | { secondStep: true }>
  /** The code from the authenticator app, or a spare one, which works once. Allow only a few tries, and remember who gave the password on your server. `trust`: give this browser a cookie, and don't ask it for 30 days. */
  giveCode(step: ParleySecondStep): Promise<Answer>
  signUp(account: { email: string; password: string }): Promise<Answer>
  sendLink(email: string, reason: "sign-up" | "reset"): Promise<Answer>
  /** Whoever can read the email still needs the code, so this can answer `secondStep` too. */
  newPassword(password: string): Promise<Answer | { secondStep: true }>
  /** The provider asks for a second step of its own. */
  signInWith(provider: Provider): Promise<Answer>
  signOut(): Promise<Answer>
  /** What an invite says, to whoever has its link. Null when it was used or taken back. */
  openInvite(code: string): Promise<ParleyInvite | null>
  /** Lets them in, and signs them in. Refuse someone who is signed in with another address. The name and the password are for who has no account yet. */
  joinWorkspace(code: string, who: { name: string; password: string }): Promise<Answer>
  declineInvite(code: string): Promise<Answer>
  /** The forms and the answers go with it. Someone who does not own the workspace only leaves it, and everything stays. */
  deleteAccount(): Promise<Answer>

  /** Saves a form, or adds a new one. It never changes what people see: that is `publishForm`. Answers another link for a new form when a form that this person can't see has it. */
  saveForm(form: FormRecord): Promise<Answer | { slug: string }>
  /** Saves how the answers of a form are shown. `saveForm` leaves this alone, so a page that was open all day never puts an old report back. */
  saveResults(formId: string, change: ParleyResults): Promise<Answer>
  /** Puts the draft in front of people. Look at it again with `issuesIn` first. */
  publishForm(id: string): Promise<{ publishedAt: string } | { error: string }>
  /** What went out before, the newest first. `publishForm` adds one each time. */
  loadVersions(formId: string): Promise<FormVersion[]>
  /** A few words to find a version again. */
  nameVersion(id: string, note: string): Promise<Answer>
  /** What the team said about the parts of a form, the newest first. Only for people who can open the form. */
  loadComments(formId: string): Promise<FormComment[]>
  addComment(formId: string, about: string, text: string): Promise<FormComment | { error: string }>
  /** Adds a reply, and answers the comment as it is now. */
  replyComment(id: string, text: string): Promise<FormComment | { error: string }>
  /** Puts a comment away, or opens it again. */
  closeComment(id: string, done: boolean): Promise<Answer>
  /** Only for the person who wrote it. The replies go with it. */
  deleteComment(id: string): Promise<Answer>
  /** Translates these texts, and answers them by key. Keep what is in {{ }} as it is. This is the place for your AI. */
  translate(formId: string, language: string, texts: { key: string; text: string }[]): Promise<Record<string, string> | { error: string }>
  /** Puts them in the bin. Their links stop, and their answers, comments and versions stay for as long as `BIN_DAYS`. */
  deleteForms(ids: string[]): Promise<Answer>
  /** The forms in the bin, the last one first. Delete what is older than `BIN_DAYS` on your server, once a day. */
  loadBin(): Promise<ParleyBinnedForm[]>
  /** Takes forms out of the bin, and answers them. Give one a new link when another form took it, and the first space when its own is gone. */
  restoreForms(ids: string[]): Promise<FormRecord[] | { error: string }>
  /** Deletes these for good, with their answers, comments and versions. */
  emptyBin(ids: string[]): Promise<Answer>
  /** Another form may have this link already. */
  setSlug(id: string, slug: string): Promise<Answer>
  /** Makes a form from what someone describes in words. This is the place for your AI. */
  describeForm(words: string): Promise<{ name: string; content: FormContent } | { error: string }>
  /** Its name, or a new space. Leaves who sees it as it is. */
  saveSpace(space: Pick<ParleySpace, "id" | "name">): Promise<Answer>
  /** Who sees it. Without `people` everyone does. */
  shareSpace(id: string, people?: FormSpacePerson[]): Promise<Answer>
  /** Its forms go to the first space that is left. */
  deleteSpace(id: string): Promise<Answer>
  /** Emails the link. Leaves out a contact who is `quiet`. Answers the invites, with the ids your server gave them. */
  sendInvites(formId: string, emails: string[], note: string): Promise<FormInvite[] | { error: string }>

  /** The emails that went out for this form, the newest first. `mailOf` and `mailHtml` make them. */
  loadMails(formId: string): Promise<FormSentMail[]>
  /** Sends one of the two emails to this address, with an answer that is there or a made-up one. Answers what it sent. */
  sendTestMail(formId: string, kind: FormMailKind, to: string): Promise<FormSentMail | { error: string }>
  /** Sends one that did not arrive once more. Answers it as it is now. */
  sendMailAgain(formId: string, id: string): Promise<FormSentMail | { error: string }>

  /** How all forms did in the last days. `pulseOf` counts it. */
  loadPulse(days: number): Promise<FormPulse>
  /** The newest answers to all forms, at most this many. `latestOf` picks them. */
  loadLatest(filter: FormLatestFilter, most: number): Promise<ParleyLatestPage>
  /** Looks for these words in the people and in what they said. A few of each are enough. */
  find(text: string): Promise<{ people: FormContact[]; answers: FormAnswer[] }>
  /** Leave out the ones over the limit of the plan, with `heldBack`, here and in the two above. */
  loadAnswers(formId: string): Promise<FormAnswer[]>
  changeAnswers(formId: string, ids: string[], change: Pick<Partial<FormAnswer>, "starred" | "tags" | "spam">): Promise<Answer>
  deleteAnswers(formId: string, ids: string[]): Promise<Answer>
  /** Finds what several people wrote about in their answers to one question. This is the place for your AI. */
  findTopics(formId: string, questionId: string): Promise<FormTopic[] | { error: string }>
  /** Calls back when something came in from outside this page. Answers how to stop. */
  watch?(onChange: () => void): () => void

  /** A question to the people behind the app. Answer it by email. */
  askHelp(question: ParleyQuestionToUs): Promise<Answer>
  /** Whether a help article helped. */
  rateArticle(id: string, helped: boolean): Promise<Answer>
  /** Someone wants to open a page of the app that they can't. Tell the admins, and never tell the person if it is there. */
  askAccess(path: string): Promise<Answer>

  /* The page that people answer on. All of these work without an account. */
  /**
   * Counts a visit, also for the link they came by. Null when there is no such form.
   * When the password is right, give the browser a cookie for this form, and ask for that cookie in every
   * call below. Slow down someone who tries many. Another cookie remembers who sent their one answer.
   */
  openForm(slug: string, more?: { password?: string; source?: string }): Promise<ParleyOpenForm | null>
  /** Null when there is no such report, or when it is off. Make it with `reportOf`. */
  openReport(slug: string): Promise<ParleyOpenReport | null>
  /** Counts a visit. Null when there is no such page, when it is not public, or when the form it went out with is not published. `sendAnswer` counts an answer for the page whose `source` it came with, and an answer that is deleted or marked as spam is taken off again. */
  openLanding(slug: string): Promise<ParleyOpenLanding | null>
  /** An answer that is not finished yet. */
  keepAnswer(answer: ParleySending): Promise<void>
  /** Check it again with `problemWith` and `wayThrough`: a browser can send anything. Give `problemWith` a 1 there, because today may be another day where they are. Check too that you gave out its receipt, that its time is still free, and that this person did not answer before when `once` is set. */
  sendAnswer(answer: ParleySending): Promise<Answer>
  sendFile(formId: string, file: File): Promise<FormFile | { error: string }>
  /**
   * Charges what the question costs in the form that is out, and refuses when that is not the price the person saw.
   * The same key is the same payment, and one answer pays for a question once, also after its page was closed.
   * Throw when nobody knows if it was paid.
   */
  chargeForm(payment: { answerId: string; formId: string; questionId: string; price: number; currency: string; key: string }, card: ParleyCard): Promise<{ receipt: ParleyReceipt } | { error: string }>
  /** The times of these days that nobody has booked, as yyyy-mm-ddThh:mm on the clock of the question. `timesFrom` makes all of them. */
  freeTimes(formId: string, questionId: string, from: string, days: number): Promise<string[]>

  /** Loaded when someone looks at the contacts. `personIn` and `mergePerson` make a contact from an answer with an address: do that in `sendAnswer`. */
  loadContacts(): Promise<ParleyContacts>
  /** What happened between you and one person, the newest first. `eventsOf` makes it. */
  loadPerson(id: string): Promise<FormContactEvent[]>
  /** Saves a person, or adds a new one. Refuse an address that someone else has. */
  saveContact(contact: FormContact): Promise<Answer>
  /** Puts these people in a group, or takes them out. */
  groupContacts(ids: string[], group: string, on: boolean): Promise<Answer>
  /** What they answered stays in the forms. */
  deleteContacts(ids: string[]): Promise<Answer>
  /** Adds who is new and fills in who is there, by address. `over`: what the file says wins. */
  importContacts(people: FormPerson[], more: { group?: string; over: boolean }): Promise<{ added: number; changed: number } | { error: string }>
  saveContactGroup(group: FormContactGroup): Promise<Answer>
  /** The people stay. */
  deleteContactGroup(id: string): Promise<Answer>
  saveContactField(field: FormContactField): Promise<Answer>
  /** What was written in it goes too. */
  deleteContactField(id: string): Promise<Answer>

  /**
   * What happens by itself. Look after each answer, and each time someone joins a group, which of them start: `startsWith`,
   * `whoStopped` and `startRun`. Then call `goOn`, save the run, and do what it answers. Call it again when `wakesAt` has come.
   * One with an issue in `automationIssues` stands still, also when it is on.
   */
  loadAutomations(): Promise<FormAutomation[]>
  /** Saves one, or adds a new one. The numbers in it are yours to count. */
  saveAutomation(automation: FormAutomation): Promise<Answer>
  /** Who is on their way in it stops there. */
  deleteAutomation(id: string): Promise<Answer>
  /** Who went through it, the newest first. */
  loadRuns(id: string): Promise<FormRun[]>
  /** Puts people at its start by hand. Leaves out who is on their way already. */
  startRuns(id: string, contactIds: string[]): Promise<{ started: number } | { error: string }>
  /** Takes someone out. */
  stopRun(id: string): Promise<Answer>
  /** What would happen to this person, without the waits. Nothing is sent or changed. */
  tryAutomation(id: string, contactId: string): Promise<FormRun | { error: string }>

  /** Saves a brand kit, or adds a new one. The forms that use it keep their look. */
  saveKit(kit: FormKit): Promise<Answer>
  /** The forms keep their look. When new forms started with it, they start with "plum" again. */
  deleteKit(id: string): Promise<Answer>
  /** Keeps a logo and answers its address, for everyone to see. Check that it is a PNG, a JPEG or a WebP: the app turns an SVG into a PNG first. */
  sendPicture(file: File): Promise<{ src: string } | { error: string }>
  /** Reads the name, the logo and the colours of a website. Your server asks for the page, so refuse an address inside your own network. */
  readBrand(address: string): Promise<ParleyBrandFound | { error: string }>

  /** Saves a page, or adds a new one. It never changes what people see: that is `publishLanding`. Someone may change a page when they may change its form, the one it has and the one it gets. Answers another link for a new page when one that this person can't see has it. */
  saveLanding(page: FormLanding): Promise<Answer | { slug: string }>
  /** Puts the draft in front of people, or takes the page away from them. Answers what is out now, which `landingLive` makes. Look at it again with `landingIssues` first. */
  publishLanding(id: string, on: boolean): Promise<{ live?: FormLandingLive } | { error: string }>
  /** Another page may have this link already. */
  setLandingSlug(id: string, slug: string): Promise<Answer>
  /** The form and its answers stay. */
  deleteLanding(id: string): Promise<Answer>

  /** Answers the account it was joined to. */
  connect(app: string): Promise<{ account: string } | { error: string }>
  disconnect(app: string): Promise<Answer>
  /** Sends one made-up answer to a connection, or a delivery that failed once more. Answers the form as it is after that. */
  testConnection(formId: string, connectionId: string, deliveryId?: string): Promise<FormRecord | { error: string }>
  /** `secret` is shown once and never again, so keep only a hash of it. */
  makeKey(name: string): Promise<{ key: ParleyKey; secret: string } | { error: string }>
  deleteKey(id: string): Promise<Answer>

  /** Adds a web address of your own, and answers it with the records that have to be at the domain company. */
  addAddress(host: string): Promise<FormAddress | { error: string }>
  /** Looks if the records are there now. Answers what it found. Then get a certificate for it. */
  checkAddress(id: string): Promise<FormAddress | { error: string }>
  /** Its forms go back to your usual address. */
  deleteAddress(id: string): Promise<Answer>

  saveAccount(change: Partial<ParleyAccount>): Promise<Answer>
  savePreferences(change: Partial<ParleyPreferences>): Promise<Answer>
  /** Answers the new members, with the ids your server gave them. */
  invite(emails: string[], role: ParleyRole): Promise<ParleyMember[] | { error: string }>
  setRole(id: string, role: ParleyRole): Promise<Answer>
  removeMember(id: string): Promise<Answer>
  /** The link of an invite that was sent, to hand on by yourself. */
  inviteCode(id: string): Promise<{ code: string } | { error: string }>
  /** Who did what, at most this many. Write a line down in every function that changes something, and keep what `doingsIn` needs. */
  loadActivity(filter: FormDoingFilter, most: number): Promise<ParleyDoingsPage>
  /** How this month goes. */
  loadUsage(): Promise<FormUsage>
  changePassword(old: string, next: string): Promise<Answer>
  /** Makes the key that an authenticator app asks for. Keep it with this person, and let it count only after `setTwoStep` got a right code. */
  startTwoStep(): Promise<{ secret: string } | { error: string }>
  /** Turned on, it answers the spare codes. They are shown once, so keep only a hash of each. Turned off, the old ones stop. */
  setTwoStep(on: boolean, code?: string): Promise<Answer | { codes: string[] }>
  endSession(id: string): Promise<Answer>

  /** Answers the plan as it is after the payment. The same key is the same payment, so charge it once and answer the same again. Throw when nobody knows if it was paid. */
  pay(order: ParleyOrder, key: string): Promise<{ billing: ParleyBillingInfo; usage: ParleyUsage } | { error: string }>
  /** The next payment is taken from this card. Answers how to show it. */
  saveCard(card: ParleyCard): Promise<{ card: NonNullable<ParleyBillingInfo["card"]> } | { error: string }>
  /** Goes to another plan with the card that is there. Work out what is due with `switchPlan`, and refuse fewer seats than people. Refuse with `problem: "price-changed"` when it is not the `due` that the person saw. What starts later is in `next`. The same key is the same payment. */
  changePlan(order: ParleyPlanOrder, key: string): Promise<{ billing: ParleyBillingInfo; usage: ParleyUsage } | { error: string; problem?: "price-changed" }>
  /** The plan goes on until the day it is paid to. Off: it goes on after all, and a change that was planned is dropped too. */
  cancelPlan(cancel: boolean, why?: ParleyLeaving): Promise<Answer>
  /** What is on the invoices from now on. */
  saveBillTo(to: ParleyBillTo): Promise<Answer>
}

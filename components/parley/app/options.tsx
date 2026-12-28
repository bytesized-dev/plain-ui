import type { ParleyApp } from "@/components/parley/blocks/connections"
import type { ParleyPlan } from "@/components/parley/blocks/plans"
import type { ParleyChip } from "@/components/parley/ui/chips"
import { BellIcon } from "@/components/icons/bell"
import { MailIcon } from "@/components/icons/mail"
import { MessageIcon } from "@/components/icons/message"
import { TableIcon } from "@/components/icons/table"
import { UsersIcon } from "@/components/icons/users"
import { WebhookIcon } from "@/components/icons/webhook"

/* The words and the choices of the product. This is the first file to make your own. */

export const USES: ParleyChip[] = [
  { id: "feedback", label: "Hearing from customers" },
  { id: "signups", label: "Sign-ups and bookings" },
  { id: "clients", label: "New clients" },
  { id: "research", label: "Finding out what to build" },
  { id: "team", label: "My own team" },
  { id: "fun", label: "Quizzes and votes" },
]

/** The templates that fit each of the uses, best first. */
export const FITS: Record<string, string[]> = {
  feedback: ["after-purchase", "workshop"],
  signups: ["class-signup", "party", "waiting-list"],
  clients: ["project", "wholesale"],
  research: ["product-ask", "waiting-list"],
  team: ["week", "apply"],
  fun: ["quiz", "picture-vote"],
}

/** Prices are in cents. Change them, and what each plan gives, to your own. */
export const PLANS: ParleyPlan[] = [
  { id: "free", name: "Free", about: "For a form now and then.", price: { monthly: 0, yearly: 0 }, features: ["100 answers a month", "As many forms as you like", "Every kind of question", "Your answers as a file"] },
  { id: "studio", name: "Studio", about: "For one person who asks for a living.", price: { monthly: 1900, yearly: 19000 }, suggested: true, features: ["1,000 answers a month", "Your own look, without our name", "Webhooks and other apps", "Files from the people who answer"] },
  { id: "team", name: "Team", about: "For everyone who works with the answers.", price: { monthly: 1500, yearly: 15000 }, perSeat: true, features: ["10,000 answers a month", "Everything in Studio, for each person", "Roles, and one bill", "Access keys"] },
]
export const PLAN_LIMITS: Record<string, number> = { free: 100, studio: 1000, team: 10000 }

/** Who the invoices are from: your company, its address and its tax number. */
export const SELLER = ["Your company", "1 Example Street", "Your city"]

/** What someone can say when they stop. */
export const LEAVING: ParleyChip[] = [
  { id: "price", label: "It costs too much" },
  { id: "done", label: "I am done with my forms" },
  { id: "missing", label: "Something is missing" },
  { id: "hard", label: "It is hard to use" },
  { id: "other-tool", label: "I use something else now" },
  { id: "later", label: "I will come back" },
]

export const PLAN_QUESTIONS = [
  { question: "What happens when I reach the limit?", answer: "Your forms stay open and every answer is kept. You see the ones over the limit once the month is over, or right away on a bigger plan." },
  { question: "Can I stop at any time?", answer: "Yes, in the settings under Plan and billing. You keep the plan until the day you paid to." },
  { question: "Do the people who answer need an account?", answer: "No. They open the link and start." },
]

/** Where answers can go. Put the real services you support here, with their names. */
export const APPS: ParleyApp[] = [
  { id: "webhook", name: "Webhook", about: "Sends each answer to an address of yours.", icon: <WebhookIcon />, target: "Address", placeholder: "https://example.com/hooks/forms", isUrl: true },
  { id: "sheet", name: "Spreadsheet", about: "Adds a row for each answer.", icon: <TableIcon />, target: "Name of the sheet", placeholder: "Spring class", joins: true },
  { id: "chat", name: "Team chat", about: "Posts each answer in a channel.", icon: <MessageIcon />, target: "Channel", placeholder: "#new-answers", joins: true },
  { id: "list", name: "Mailing list", about: "Adds people who left their email.", icon: <MailIcon />, target: "List", placeholder: "Newsletter", joins: true },
  { id: "contacts", name: "Contacts", about: "Makes a contact of everyone who answers.", icon: <UsersIcon />, target: "Group", placeholder: "Leads", joins: true },
  { id: "phone", name: "Phone alert", about: "A note on your phone for each answer.", icon: <BellIcon />, target: "Device", placeholder: "My phone", joins: true },
]

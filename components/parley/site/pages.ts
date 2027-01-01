import { BASE } from "@/components/parley/app/paths"

/*
 * The website is a form itself: each page asks one question, and what you answer changes the page. This is the list of
 * them, in the order they are asked. The menu, the count at the top and the end of every page read it.
 */
export type SitePage = { id: string; name: string; /** What the page asks. */ ask: string; about: string; group: "Make" | "Send" | "Read" | "Prices"; /** The look its question has in the menu. */ theme: string }

export const SITE = `${BASE}/landing`
export const sitePath = (id = "") => (id ? `${SITE}/${id}` : SITE)

export const SITE_PAGES: SitePage[] = [
  { id: "questions", name: "Questions", ask: "What would you like to ask?", about: "Write it where people read it, and pick from 27 ways to answer.", group: "Make", theme: "blush" },
  { id: "looks", name: "Looks", ask: "Which one looks like you?", about: "Your colours, your font and your picture on every form.", group: "Make", theme: "signal" },
  { id: "paths", name: "Paths", ask: "Have you made pottery before?", about: "Ask people only what fits what they said.", group: "Make", theme: "kiln" },
  { id: "sharing", name: "Sharing", ask: "Where will people find it?", about: "A link, a code on the door, an email, or your own website.", group: "Send", theme: "harbour" },
  { id: "bookings", name: "Bookings", ask: "When would you like to come?", about: "A time, a signature and a deposit in one form.", group: "Send", theme: "sunrise" },
  { id: "languages", name: "Languages", ask: "Which language do you answer in?", about: "One form that everyone can read, hear and use.", group: "Send", theme: "cobalt" },
  { id: "answers", name: "Answers", ask: "How was the workshop?", about: "See what people said without reading every line.", group: "Read", theme: "meadow" },
  { id: "follow-up", name: "Follow-up", ask: "How long should we wait?", about: "Emails that go out by themselves after an answer.", group: "Read", theme: "night" },
  { id: "prices", name: "Prices", ask: "How many answers do you expect?", about: "Free up to 100 a month. Two plans after that.", group: "Prices", theme: "plum" },
]
export const SITE_GROUPS = ["Make", "Send", "Read"] as const

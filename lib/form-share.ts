import { slugOf, type FormAnswer, type FormCard, type FormContent, type FormSource } from "@/lib/form-model"

/** The part of a link that says where someone came from. A value of your own starts with a letter, so the two never clash. */
export const SOURCE = "_from"
/** In the link of a form that stands inside a page: the page comes first, so the form does not take the focus. */
export const INSIDE = "_in"

/** The link for one place. */
export const linkFrom = (link: string, key: string) => `${link}${link.includes("?") ? "&" : "?"}${SOURCE}=${encodeURIComponent(key)}`

/** A key for a new link that no other link of the form has. */
export function sourceKey(name: string, sources: Pick<FormSource, "key">[]) {
  const base = slugOf(name) || "link"
  let key = base
  for (let n = 2; sources.some((one) => one.key === key); n++) key = `${base}-${n}`
  return key
}

/** Counts these answers in or out of the links they came by. One that is spam or deleted does not count. */
export const countAnswers = (sources: FormSource[] | undefined, answers: Pick<FormAnswer, "source">[], by: 1 | -1) =>
  sources?.map((one) => ({ ...one, answers: Math.max(0, one.answers + by * answers.filter(({ source }) => source === one.key).length) }))

/** The text for someone nobody knows yet: "Hi {{name}}, welcome" is "Hi, welcome". */
export const sayPlain = (text = "") => text.replace(/[\s,]*\{\{[^{}]*\}\}/g, "").trim()

/**
 * What a chat, a post or a search result shows for a form. Your page needs it as
 * its metadata: the title, the description, and the picture as `og:image`. A picture
 * such as "art:hills" is one of the drawings and has no address: draw it on your
 * server first, for example with `ImageResponse` and the shapes in ui/art.tsx.
 */
export function cardOf(name: string, content: FormContent, card: FormCard = {}) {
  const title = card.title?.trim() || sayPlain(content.welcome?.title) || name
  const text = card.text?.trim() || sayPlain(content.welcome?.text) || (content.questions.length === 1 ? "One question." : `${content.questions.length} questions.`)
  return { title, text, picture: card.picture || content.theme.picture, listed: !!card.listed }
}

/** One line at the domain company that has to be there. */
export type FormAddressRecord = { type: "CNAME" | "TXT"; name: string; value: string; /** It was there at the last look. */ found?: boolean }
/** A web address of your own, such as forms.example.com. */
export type FormAddress = { id: string; host: string; records: FormAddressRecord[]; /** Every record is there, so the links work. */ ready: boolean; /** The last look. */ checkedAt?: string }

/** The name in what someone typed or pasted: "https://Forms.example.com/a" gives "forms.example.com". */
export const hostOf = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.$/, "")

/** Why this name can't be used, or nothing when it can. */
export function hostProblem(host: string) {
  if (!host) return "Write an address, such as forms.example.com."
  if (host.length > 253 || !/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(host)) return "That is not a web address. It looks like forms.example.com."
  /* The name itself, without a word in front, usually holds a whole site, and it can't point somewhere else. */
  const parts = host.split(".")
  const isBare = parts.length === 2 || (parts.length === 3 && parts[2].length === 2 && /^(co|com|org|net|ac|gov|edu|ne|or)$/.test(parts[1]))
  if (isBare) return `Put a word in front, such as forms.${host}. Your site stays where it is.`
}

import { addressOf, fillIn, inkOn, isAddress, isEmpty, isFiles, isSilent, nameIn, sayMoney, sayValue, wayThrough, type FormAnswer, type FormContent, type FormMail, type FormMailKind, type FormTheme, type FormValue } from "@/lib/form-model"
import { put, wordsFor } from "@/lib/form-words"

/* The emails a form sends by itself: one to the person who answered, one to you. Your server makes them with `mailOf` and `mailHtml`, and the page that shows them uses the same. */

/** An email that is ready to go. */
export type FormReadyMail = { to: string[]; replyTo?: string; subject: string; text: string; rows: { title: string; value: string }[]; button?: { label: string; link: string }; /** Who it is from. */ by: string; theme: FormTheme; language: string }

/** The addresses in a text, and what in it is not one. */
export function readAddresses(text: string) {
  const all = [...new Set(text.split(/[\s,;]+/).filter(Boolean))]
  return { good: all.filter(isAddress), bad: all.filter((one) => !isAddress(one)) }
}

/** A text without the places of answers that are gone. */
export const withoutLost = (text: string, content: FormContent) => text.replace(/ ?\{\{([^{}]+)\}\}/g, (all, id: string) => (id === "score" || content.questions.some((one) => one.id === id) || content.variables?.some((one) => one.id === id) || content.hidden.includes(id) ? all : ""))

/** What an email says until someone writes it. */
export function startMail(kind: FormMailKind, language: string): FormMail {
  const words = wordsFor(language)
  return kind === "thanks" ? { to: "", replyTo: "", subject: words.mailSubject, text: words.mailText, answers: true } : { to: "", replyTo: "", subject: "New answer: {form}", text: "Someone filled in your form.", answers: true }
}

/** A link that is safe in an email. Without https:// it gets one. */
export function safeLink(link: string) {
  const text = link.trim()
  if (!text) return undefined
  const whole = /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`
  if (!URL.canParse(whole)) return undefined
  const { protocol, href, hostname } = new URL(whole)
  return protocol === "mailto:" || (/^https?:$/.test(protocol) && hostname.includes(".")) ? href : undefined
}

/* What the receipt says, because the price may be another one by now. */
const sayPaid = (value: FormValue) => (typeof value === "object" && !Array.isArray(value) ? sayMoney(Number(value.amount), value.currency) : "")

/** What someone wrote, as lines of a list. What they were not asked or skipped is left out. */
function rowsOf(content: FormContent, { values, hidden }: Pick<FormAnswer, "values" | "hidden">) {
  const { yes, no } = wordsFor(content.language, content.words)
  return wayThrough(content, values, hidden).ids.flatMap((id) => {
    const question = content.questions.find((one) => one.id === id)!
    const value = values[id]
    if (isSilent(question.kind) || isEmpty(value)) return []
    const said = question.kind === "payment" ? sayPaid(value) : isFiles(question.kind) && Array.isArray(value) ? value.map((one) => (typeof one === "string" ? one : one.name)).join(", ") : sayValue(question, value, yes, no)
    return [{ title: fillIn(question.title, content, values, hidden), value: said }]
  })
}

/**
 * The email for one answer. Null when nobody can get it. Without an `answer` it
 * is a look at how it will be, with the names of the questions in place of answers.
 */
export function mailOf({ kind, mail, content, name, by, owner, answer, language = content.language }: { kind: FormMailKind; mail?: FormMail; content: FormContent; /** The name of the form. */ name: string; /** Who sends it. */ by: string; /** Where your own emails go when nothing else is said. */ owner: string; answer?: Pick<FormAnswer, "values" | "hidden">; language?: string }): FormReadyMail | null {
  const start = startMail(kind, language)
  const now = mail ?? start
  const theirs = answer && addressOf(content, answer.values, kind === "thanks" ? now.to : "")
  /* Half an address, or none, must not cost the owner an email. */
  const named = readAddresses(now.to).good
  const to = kind === "news" ? (named.length ? named : [owner]) : theirs ? [theirs] : []
  if (answer && !to.length) return null
  const fill = (text: string) => put(answer ? fillIn(text, content, answer.values, answer.hidden) : nameIn(text, content), { form: name })
  const link = now.button?.label.trim() ? safeLink(now.button.link) : undefined
  return {
    to,
    /* An answer to your own email goes to the person it is about. */
    replyTo: [now.replyTo.trim(), kind === "news" ? theirs : owner].find((one) => one && isAddress(one)),
    /* A line break in a subject could start a header of its own. */
    subject: fill(now.subject.trim() || start.subject).replace(/\s+/g, " ").trim().slice(0, 200),
    text: fill(now.text.trim() || start.text),
    rows: !now.answers ? [] : answer ? rowsOf(content, answer) : content.questions.filter((one) => !isSilent(one.kind)).map((one, n) => ({ title: nameIn(one.title, content), value: `[answer ${n + 1}]` })),
    ...(link && { button: { label: now.button!.label.trim(), link } }),
    by: by || name,
    theme: content.theme,
    language,
  }
}

/** Only the address of a picture, never code. Many mail programs draw no SVG. */
const isPicture = (src: string) => /^(https?:\/\/|data:image\/)/i.test(src) && !/^data:image\/svg|\.svg([?#]|$)/i.test(src)
const safe = (text: string) => text.replace(/[&<>"']/g, (letter) => `&#${letter.charCodeAt(0)};`)
const lines = (text: string) => safe(text).replace(/\r?\n/g, "<br>")

/** The email as HTML, with its colours written out, the way mail programs want it. What people wrote is never read as code. */
export function mailHtml({ subject, text, rows, button, by, theme, language }: FormReadyMail) {
  const font = "font-family:-apple-system,system-ui,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
  const round = { square: "2px", soft: "10px", round: "22px" }[theme.corners]
  return `<!doctype html><html lang="${safe(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${safe(subject)}</title></head><body style="margin:0;background:#f4f2f5;${font};color:#2b262d;font-size:15px;line-height:1.55">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${safe(theme.button)};height:6px;line-height:6px;font-size:0">&nbsp;</td></tr>
${theme.logo && isPicture(theme.logo.src) ? `<tr><td style="background:${safe(theme.page)};color:${safe(theme.ink)};padding:20px 28px"><img src="${safe(theme.logo.src)}" alt="${safe(theme.logo.alt || by)}" height="32" style="display:block;height:32px;width:auto;max-width:200px;border:0"></td></tr><tr><td style="height:20px;line-height:20px;font-size:0">&nbsp;</td></tr>` : `<tr><td style="padding:28px 28px 8px;font-weight:600">${safe(by)}</td></tr>`}
<tr><td style="padding:0 28px 20px;overflow-wrap:anywhere">${text.trim().split(/\n\s*\n/).map((part) => `<p style="margin:0 0 14px">${lines(part)}</p>`).join("")}</td></tr>
${button ? `<tr><td style="padding:0 28px 28px"><a href="${safe(button.link)}" style="display:inline-block;background:${safe(theme.button)};color:${inkOn(theme.button)};text-decoration:none;font-weight:600;padding:12px 20px;border-radius:${round}">${safe(button.label)}</a></td></tr>` : ""}
${rows.length ? `<tr><td style="padding:0 28px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map((row) => `<tr><td style="border-top:1px solid #e6e2e7;padding:12px 0;overflow-wrap:anywhere"><div style="color:#635a66;font-size:13px">${lines(row.title)}</div><div>${lines(row.value)}</div></td></tr>`).join("")}</table></td></tr>` : ""}
</table></td></tr></table></body></html>`
}

/** The same without any look, for programs that show only text. */
export const mailPlain = ({ text, rows, button, by }: FormReadyMail) => [text.trim(), button && `${button.label}: ${button.link}`, rows.map((row) => `${row.title}\n${row.value}`).join("\n\n"), by].filter(Boolean).join("\n\n")

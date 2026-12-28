import { problemIn } from "@/lib/block-hooks"

/* What the apps of the products share. */

/** The page to go to after signing in, from `?next=` in the address. Only a page of the app that lives at `base` counts, never another site. */
export function nextPathIn(search: string, base: string, paths: { home: string; signIn: string }) {
  const next = new URLSearchParams(search).get("next")
  if (!next || !URL.canParse(next, window.location.origin)) return paths.home
  /* Read the way the browser reads it, which leaves out a tab or a line break that would hide another address. */
  const { origin, pathname, search: more, hash } = new URL(next, window.location.origin)
  const mine = origin === window.location.origin && (pathname === base || pathname.startsWith(`${base}/`)) && !pathname.startsWith("//") && !pathname.startsWith(paths.signIn)
  return mine ? pathname + more + hash : paths.home
}

/** An answer that says it failed becomes `{ error }`, so the block that asked shows why. */
export async function check<T>(answer: Promise<T>) {
  const value = await answer
  const problem = problemIn(value)
  return problem ? { error: problem } : value
}

/** Gives someone a file to keep. */
export function saveFile(name: string, content: string | Blob, type = "text/plain") {
  const url = URL.createObjectURL(typeof content === "string" ? new Blob([content], { type }) : content)
  Object.assign(document.createElement("a"), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })

/** "10:24 AM" for today, "Yesterday", or "Dec 3". */
export function when(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  if (Number.isNaN(date.getTime())) return ""
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return date.getTime() >= midnight ? clock.format(date) : date.getTime() >= midnight - 86_400_000 ? "Yesterday" : day.format(date)
}

export const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))

/** What is kept in localStorage under this key, or null. */
export function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null")
  } catch {
    return null
  }
}

/** Takes this long, because the wait is what someone sees: a customer who looks for their card. */
export const take = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((done, stop) => {
    if (signal?.aborted) return stop(signal.reason)
    const timer = setTimeout(done, ms)
    signal?.addEventListener("abort", () => (clearTimeout(timer), stop(signal.reason)), { once: true })
  })

/**
 * Waits for the server that is not there. Nobody who tries an app should wait for a load or a save, so those
 * take a tenth of the time. What someone watches keeps all of it: 800 and more, such as a payment or a file
 * that is read, and all that can be stopped, such as a deploy or an answer that comes word by word.
 */
export const wait = (ms: number, signal?: AbortSignal) => take(signal || ms >= 800 ? ms : ms / 10, signal)

/** A first name from an email. */
export function nameOf(email: string) {
  const first = email.split("@")[0].split(/[.\-_+0-9]/).filter(Boolean)[0] ?? "You"
  return first[0].toUpperCase() + first.slice(1)
}

/** Whether a sample takes this code. Any six numbers will do, so nobody has to be told one. 404404 is refused, to see what a wrong code does. */
export const takesCode = (code = "") => /^\d{6}$/.test(code) && code !== "404404"

/** Whether an email starts with nothing in it, such as new@example.com. Any other one that has no account here opens the sample account. */
export const startsEmpty = (email: string) => /^new\b/i.test(email.trim())

const SIGN_UPS = "sample-sign-ups-"
/** Keeps that this email made an account in this browser, so it is not taken for the sample account later. */
export const keepSignUp = (app: string, email: string) => write(SIGN_UPS + app, [...new Set([...(read<string[]>(SIGN_UPS + app) ?? []), email.trim().toLowerCase()])])
/** Whether this email has an account of its own: it made one in this browser, or it starts with nothing in it. */
export const hasOwn = (app: string, email: string) => startsEmpty(email) || !!read<string[]>(SIGN_UPS + app)?.includes(email.trim().toLowerCase())

/** How long the link of an email takes until the sample opens it by itself, because no email is sent. */
export const LINK_OPENS = 2500

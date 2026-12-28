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

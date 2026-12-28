const relative = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" })
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" })

/** A moment in words, such as "2 hours ago". After a month it is the date. */
export function when(iso: string, now = Date.now()) {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000)
  if (minutes > -1) return "just now"
  if (minutes > -60) return relative.format(minutes, "minute")
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), "hour")
  if (minutes > -60 * 24 * 30) return relative.format(Math.round(minutes / 60 / 24), "day")
  return day.format(new Date(iso))
}

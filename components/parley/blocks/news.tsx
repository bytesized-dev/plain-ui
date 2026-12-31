import { followLink } from "@/lib/block-utils"
import { newsByMonth, type FormNews } from "@/lib/form-help"
import { cn } from "@/lib/utils"
import { lostBox, ParleyArt } from "@/components/parley/ui/art"
import { ParleyTag } from "@/components/parley/ui/tag"

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
const dayName = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

/** What changed in the app, by month. What someone has not seen carries a mark. */
function ParleyNews({ news, fresh = [], today, onNavigate }: { news: FormNews[]; /** The ids of what they have not seen. */ fresh?: string[]; /** As yyyy-mm-dd. */ today?: string; onNavigate?: (href: string) => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      {newsByMonth(news, today).map(({ month, items }) => (
        <section key={month} aria-label={monthName.format(new Date(`${month}-01`))} className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <h2 className="text-[15px] font-semibold">{monthName.format(new Date(`${month}-01`))}</h2>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4">
            {items.map(({ id, date, title, text, kind, picture, go }) => (
              <li key={id} className="grid overflow-hidden rounded-(--card-radius) border border-line bg-surface sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="grid content-start justify-items-start gap-1.5 p-4 sm:p-5">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] text-ink-2">
                    <time dateTime={date}>{dayName.format(new Date(date))}</time>
                    <ParleyTag tone={kind === "new" ? "brand" : "neutral"}>{kind === "new" ? "New" : "Better"}</ParleyTag>
                    {fresh.includes(id) && <ParleyTag tone="ok">Not seen yet</ParleyTag>}
                  </p>
                  <h3 className="text-[17px] font-medium text-balance">{title}</h3>
                  <p className="max-w-[60ch] text-pretty text-ink-2">{text}</p>
                  {go && <a href={go.href} onClick={(event) => followLink(event, go.href, onNavigate)} className="mt-1 inline-flex min-h-8 items-center rounded-[4px] font-medium underline underline-offset-4 focus-ring">{go.label}</a>}
                </div>
                {picture && <div aria-hidden className={cn("h-28 overflow-hidden max-sm:order-first sm:h-full sm:min-h-36 sm:w-48", lostBox)}><ParleyArt src={picture} /></div>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export { ParleyNews }

"use client"

import type { FormReportPage } from "@/lib/form-answers"
import { cn } from "@/lib/utils"
import { ParleyFigures } from "@/components/parley/blocks/numbers"
import { ParleyResult } from "@/components/parley/blocks/results"
import { ParleyEmpty } from "@/components/parley/ui/empty"

const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" })

/** The answers of a form as a page for other people: what it is about, the numbers, and each question summed up. */
function ParleyReport({ report, by, heading: Title = "h1", className }: { report: FormReportPage; /** Who made it. */ by?: string; /** "h2" inside another page. */ heading?: "h1" | "h2"; className?: string }) {
  const { title, text, at, people, numbers, results } = report
  return (
    <article className={cn("mx-auto grid w-full max-w-[820px] grid-cols-[minmax(0,1fr)] gap-6", className)}>
      <header className="grid gap-2 pb-2">
        <Title className="text-[30px] leading-tight font-medium tracking-[-0.02em] text-balance wrap-anywhere">{title || "A report with no title"}</Title>
        {text && <p className="max-w-[62ch] text-[16px] leading-relaxed whitespace-pre-line text-ink-2">{text}</p>}
        <p className="text-[13.5px] text-ink-2">
          {people.toLocaleString("en-US")} {people === 1 ? "person" : "people"} up to {day.format(new Date(at))}
          {by && `, by ${by}`}
        </p>
      </header>
      {numbers && people > 0 && <ParleyFigures numbers={numbers} />}
      {people === 0 ? (
        <ParleyEmpty title="Nobody has answered yet">The sums show here as soon as someone does.</ParleyEmpty>
      ) : results.length === 0 ? (
        !numbers && <ParleyEmpty title="Nothing is shown">Every question is left out of this report.</ParleyEmpty>
      ) : (
        <>
          {Title === "h1" && <h2 className="sr-only">What people said</h2>}
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-4">
            {results.map((one, n) => (
              <li key={one.id} className="break-inside-avoid">
                <ParleyResult {...one} n={n + 1} />
              </li>
            ))}
          </ol>
        </>
      )}
    </article>
  )
}

export { ParleyReport }

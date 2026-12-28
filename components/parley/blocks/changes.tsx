import type { FormChange } from "@/lib/form-review"
import { ParleyTag } from "@/components/parley/ui/tag"

const KINDS = { new: { label: "New", tone: "ok" }, gone: { label: "Taken out", tone: "danger" }, changed: { label: "Changed", tone: "brand" }, moved: { label: "Moved", tone: "neutral" } } as const

/** What is different between two versions of a form, one thing per line, with the words before and after. */
function ParleyChanges({ changes }: { changes: FormChange[] }) {
  if (!changes.length) return <p className="text-ink-2">Nothing is different.</p>
  return (
    <ul aria-label="Changes" className="divide-y divide-line rounded-(--card-radius) border border-line bg-surface">
      {changes.map((one, n) => (
        <li key={n} className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 px-4 py-3.5 sm:px-5">
          <span className="w-20 shrink-0"><ParleyTag tone={KINDS[one.kind].tone}>{KINDS[one.kind].label}</ParleyTag></span>
          <div className="min-w-0 flex-1 basis-60 leading-snug wrap-anywhere">
            <p className={one.from !== undefined ? "text-[13px] text-ink-2" : undefined}>{one.text}</p>
            {one.from !== undefined && (
              <p className="mt-0.5">
                <del className="text-ink-2 decoration-danger-ink">{one.from || "No words"}</del> <ins className="font-medium no-underline">{one.to || "No words"}</ins>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export { ParleyChanges }

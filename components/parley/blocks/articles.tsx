import { followLink } from "@/lib/block-utils"
import type { FormArticle } from "@/lib/form-help"
import { cn } from "@/lib/utils"
import { ChevronRightIcon } from "@/components/icons/chevron-right"

/** Help articles as links, each with its answer in one sentence. */
function ParleyArticles({ articles, hrefOf, onNavigate, className }: { articles: FormArticle[]; hrefOf: (id: string) => string; onNavigate?: (href: string) => void; className?: string }) {
  return (
    <ul className={cn("grid divide-y divide-line overflow-hidden rounded-(--card-radius) border border-line bg-surface", className)}>
      {articles.map((one) => (
        <li key={one.id}>
          <a href={hrefOf(one.id)} onClick={(event) => followLink(event, hrefOf(one.id), onNavigate)} className="flex items-center gap-3 px-4 py-3 hover:bg-hover focus-ring-inset">
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-medium">{one.title}</span>
              <span className="text-[13.5px] text-pretty text-ink-2">{one.short}</span>
            </span>
            <ChevronRightIcon aria-hidden play="none" className="size-4 shrink-0 text-ink-3" />
          </a>
        </li>
      ))}
    </ul>
  )
}

export { ParleyArticles }

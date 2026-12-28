"use client"

import * as React from "react"

import { followLink } from "@/lib/block-utils"
import type { FormArticle } from "@/lib/form-help"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyArticle } from "@/components/parley/blocks/article"
import { ParleyArticles } from "@/components/parley/blocks/articles"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyButton } from "@/components/parley/ui/button"

/** One help article, and what to read next. */
function ParleyArticleScreen({ next = [], backHref, hrefOf, onNavigate, ...article }: React.ComponentProps<typeof ParleyArticle> & { next?: FormArticle[]; backHref: string; hrefOf: (id: string) => string }) {
  return (
    <ParleyPage title={article.article.title} description={article.article.short} action={<ParleyButton kind="quiet" asChild><a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon />All help</a></ParleyButton>}>
      <ParleyArticle key={article.article.id} {...article} onNavigate={onNavigate} />
      {next.length > 0 && (
        <section aria-label="Read next" className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <h2 className="text-[17px] font-medium">Read next</h2>
          <ParleyArticles articles={next} hrefOf={hrefOf} onNavigate={onNavigate} />
        </section>
      )}
    </ParleyPage>
  )
}

export { ParleyArticleScreen }

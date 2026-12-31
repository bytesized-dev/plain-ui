"use client"

import { followLink, type SaveAnswer } from "@/lib/block-utils"
import { BIN_DAYS } from "@/lib/form-home"
import { ArrowLeftIcon } from "@/components/icons/arrow-left"
import { ParleyBin, type ParleyBinned } from "@/components/parley/blocks/bin"
import { ParleyPage } from "@/components/parley/blocks/page"
import { ParleyArt } from "@/components/parley/ui/art"
import { ParleyButton, ParleyIconButton } from "@/components/parley/ui/button"
import { ParleyEmpty } from "@/components/parley/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

/** The forms that were deleted, for as long as they can come back. */
function ParleyBinScreen({ items, onRestore, onDelete, onRetry, backHref, onNavigate }: { /** Leave it out while they load. */ items?: ParleyBinned[] | "failed"; onRestore: (ids: string[]) => SaveAnswer; onDelete: (ids: string[]) => SaveAnswer; onRetry: () => void; backHref: string; onNavigate?: (href: string) => void }) {
  return (
    <ParleyPage
      title="Bin"
      description={`Forms stay here for ${BIN_DAYS} days with their answers. Nobody can open them.`}
      action={
        <ParleyIconButton label="All forms" asChild>
          <a href={backHref} onClick={(event) => followLink(event, backHref, onNavigate)}><ArrowLeftIcon /></a>
        </ParleyIconButton>
      }
    >
      {items === "failed" ? (
        <ParleyEmpty title="The bin did not load" action={<ParleyButton kind="outline" onClick={onRetry}>Try again</ParleyButton>}>Check your connection.</ParleyEmpty>
      ) : !items ? (
        <Skeleton className="h-44 rounded-(--card-radius)" />
      ) : items.length ? (
        <ParleyBin items={items} onRestore={onRestore} onDelete={onDelete} />
      ) : (
        <ParleyEmpty title="The bin is empty" art={<ParleyArt src="art:tiles" />}>A form you delete waits here, in case you want it back.</ParleyEmpty>
      )}
    </ParleyPage>
  )
}

export { ParleyBinScreen }

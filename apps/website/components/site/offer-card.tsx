import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { WHOLE_PAGES } from "@/lib/ahead";
import { OFFER } from "@/lib/offer";
import { PRICE, SALE } from "@/lib/pricing";
import { HAS_SALE } from "@/lib/sale";
import { cn } from "@/lib/utils";

import { OfferClose } from "./offer-close";

/**
 * The sale as a small card, above the account in the sidebar and at the end of the menu of
 * a small window. In a low window the sidebar has one line of it (`folds`), so the list keeps its room.
 */
export function OfferCard({ folds, className }: { folds?: boolean; className?: string }) {
  if (!HAS_SALE) return null;
  const low = folds && "[@media(height<680px)]:hidden";
  return (
    <aside aria-label="Offer" className={cn("relative shrink-0 rounded-xl border border-line bg-surface text-[12.5px]/[18px] pro:hidden sale-over:hidden print:hidden [html[data-offer-closed]_&]:hidden", className)}>
      <Link href={OFFER.href} prefetch={WHOLE_PAGES ? false : undefined} className={cn("block rounded-xl py-2.5 ps-3 pe-9 focus-ring-inset", folds && "[@media(height<680px)]:py-1.5")}>
        <span className={cn("block font-medium text-ink", low)}>{OFFER.lead}</span>
        <span className="block text-balance text-ink-2">
          {folds && <span className="[@media(height>=680px)]:hidden">Pro: </span>}${SALE.price}
          <span className={cn(low)}> instead of ${PRICE.full} for Pro,</span> until {SALE.day}
        </span>
        <span className={cn("mt-1 block font-medium text-brand", low)}>
          {OFFER.go}
          <ArrowRightIcon className="ml-1 inline size-3.5 align-[-2px]" />
        </span>
      </Link>
      <OfferClose className="absolute top-[3px] right-1 size-6 [&_svg]:size-3.5" />
    </aside>
  );
}

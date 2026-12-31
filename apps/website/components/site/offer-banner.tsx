import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { OFFER, OFFER_ID, OFFER_KEY } from "@/lib/offer";
import { PRICE, SALE } from "@/lib/pricing";
import { HAS_SALE } from "@/lib/sale";

import { EarlyScript } from "./early-script";
import { OfferClose } from "./offer-close";

/** Before the first paint, so a closed offer never shows for a moment. It goes above whatever shows the offer. */
export function OfferEarly() {
  return <EarlyScript code={`try{if(localStorage.getItem("${OFFER_KEY}")==="${OFFER_ID}")document.documentElement.setAttribute("data-offer-closed","")}catch(e){}`} />;
}

/** The offer above the header of the landing page. The app shell has it in its sidebar (offer-card.tsx). */
export function OfferBanner() {
  if (!HAS_SALE) return null;
  return (
    <>
      <OfferEarly />
      {/* Someone with Pro has no use for it. */}
      {/* eslint-disable-next-line shadcn/no-arbitrary-values -- a light mix of two tokens, only for this banner */}
      <aside aria-label="Offer" data-offer className="ld-offer relative z-41 bg-[color-mix(in_oklab,var(--brand)_12%,var(--page))] px-11 py-2 text-center text-[13px]/5 text-ink pro:hidden sale-over:hidden print:hidden [html[data-offer-closed]_&]:hidden">
        <Link href={OFFER.href} className="rounded-sm focus-ring">
          <span className="font-medium">{OFFER.lead}</span>
          <span className="max-sm:hidden">: </span>
          <br className="sm:hidden" />
          <span className="text-ink-2">
            <span className="max-sm:hidden">Pro is </span>${SALE.price} instead of ${PRICE.full}, until <span className="max-sm:hidden">{SALE.day}</span>
            <span className="sm:hidden">{SALE.shortDay}</span>.
          </span>{" "}
          <span className="font-medium whitespace-nowrap text-brand">
            {OFFER.go}
            <ArrowRightIcon className="ml-1 inline size-3.5 align-[-2px]" />
          </span>
        </Link>
        <OfferClose className="absolute top-1/2 right-2 size-7 -translate-y-1/2 [&_svg]:size-4" />
      </aside>
    </>
  );
}

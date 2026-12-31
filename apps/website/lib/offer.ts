import { NOTIFY } from "@/lib/accounts";
import { ON_SALE, PRICE } from "@/lib/pricing";

/*
 * The offer for the first buyers, as the banner of the landing page and the card in the sidebar say it. Its
 * words follow ON_SALE and NOTIFY, so nothing here changes on the day Pro goes on sale. It has no count and no
 * end date: take both off once the last of those buyers has bought.
 */
export const OFFER = {
  lead: ON_SALE ? "Plain Pro" : "Plain Pro is coming",
  /** In front of the price where there is room for one line. */
  short: ON_SALE ? "Pro" : "Soon",
  go: ON_SALE ? "Get Pro" : NOTIFY ? "Get notified" : "See pricing",
  href: !ON_SALE && NOTIFY ? "/notify" : "/pricing",
};

/* Closing it in one place closes it in both. Another offer is a new one, so someone who closed this one sees it. */
export const OFFER_ID = `${ON_SALE ? "sale" : "soon"}-${PRICE.early}`;
export const OFFER_KEY = "plain-offer-closed";

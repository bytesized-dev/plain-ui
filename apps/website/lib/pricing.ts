/** What Plain Pro costs, in US dollars. The maintainer decides these. Both ways to pay bring all of Pro. */
export const PRICE = {
  /** Paid once. Every future update is included. */
  full: 149,
  /** Paid each year. New products and updates come while it runs, and the code stays after it ends. */
  yearly: 79,
};

/** How many days someone has to ask for their money back. */
export const REFUND_DAYS = 14;

/** On sale: the buttons lead to the checkout. While false, nothing on the site may look like one. */
export const ON_SALE = true;

/**
 * A lower price for paying once, until a moment. This is the only place that says it, and lib/sale.ts takes it off
 * by itself when it is over. The checkout takes it off with the discount in Polar, so that one has the same price
 * and the same end. docs/ACCOUNTS.md says how to change both.
 */
export const SALE = {
  on: true,
  name: "New Year sale",
  price: 99,
  /** When its last day is over everywhere on earth, so "until January 15" is true for everyone. */
  ends: "2027-01-16T12:00:00Z",
  /** That last day, in words. */
  day: "January 15",
  shortDay: "Jan 15",
};

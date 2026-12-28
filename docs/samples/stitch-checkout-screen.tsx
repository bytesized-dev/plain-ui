import type { StitchAccount, StitchChoice, StitchItem, StitchMethod, StitchQuote, StitchShop, StitchWay } from "@/components/screens/stitch-checkout-screen";
import { FreePhoto } from "./free-photo";

/* A made up clothes shop. Every name, price, address and code is invented. */

export const ITEMS: StitchItem[] = [
  {
    id: "sweater",
    name: "Heavy wool sweater",
    colour: "Oat",
    size: "M",
    sizes: [
      { size: "S", left: 6 },
      { size: "M", left: 2 },
      { size: "L", left: 9 },
      { size: "XL", left: 0 },
    ],
    quantity: 1,
    price: 12800,
    picture: <FreePhoto name="sweater" />,
  },
  {
    id: "trousers",
    name: "Straight cotton trousers",
    colour: "Denim blue",
    size: "32",
    sizes: [
      { size: "30", left: 5 },
      { size: "32", left: 12 },
      { size: "34", left: 7 },
    ],
    quantity: 1,
    price: 6800,
    was: 8800,
    picture: <FreePhoto name="trousers" />,
  },
  { id: "hat", name: "Ribbed hat", colour: "Brick", size: "One size", quantity: 2, price: 2400, picture: <FreePhoto name="hat" /> },
];
export const SHOPS: StitchShop[] = [
  { id: "canal", name: "Canal Street", address: "Canal Street 48, New York", hours: "Open 10 to 20, Sunday 11 to 18", ready: "today after 17:00" },
  { id: "bedford", name: "Bedford", address: "Bedford Avenue 212, Brooklyn", hours: "Open 11 to 19", ready: "tomorrow after 12:00" },
  { id: "pier", name: "The Pier", address: "Water Street 9, Hoboken", hours: "Open 10 to 18, closed on Monday", ready: "December 28" },
];
export const WAYS: StitchWay[] = [
  { id: "wallet", label: "Wallet", note: "Your wallet opens when you place the order." },
  { id: "later", label: "Pay in 30 days", note: "You get a bill by email. There is no interest and no fee." },
];
export const ACCOUNT: StitchAccount = {
  name: "Jo Rivera",
  email: "jo@plainui.dev",
  addresses: [
    { id: "home", label: "Home", name: "Jo Rivera", street: "Mercer Street 101", city: "New York", postcode: "10012", country: "US" },
    { id: "work", label: "Work", name: "Jo Rivera", street: "Jay Street 20", city: "Brooklyn", postcode: "11201", country: "US" },
  ],
  cards: [
    { id: "visa", brand: "Visa", last4: "4242" },
    { id: "master", brand: "Mastercard", last4: "4444" },
  ],
};
export const JO = { email: "jo@plainui.dev", name: "Jo Rivera", street: "Mercer Street 101", city: "New York", postcode: "10012", country: "US" };

export function methodsFor(country: string): StitchMethod[] {
  if (country === "JP") return [];
  if (country !== "US") return [{ id: "world", label: "January 4 to 8", note: "Duty is in the price", price: 1800 }];
  return [
    { id: "free", label: "Wednesday, December 30", note: "With the usual post", price: 0 },
    { id: "fast", label: "Monday, December 28", note: "Before 18:00", price: 900 },
    { id: "evening", label: "Saturday, December 26", note: "Between 18:00 and 21:00", price: 1500 },
  ];
}

/* In this demo WARM takes 10% off, a card that ends in 1000 has $50 on it, and one that ends in 5000 has $400. Tax is 8% in the United States. */
const CARDS: Record<string, number> = { PLAIN1000: 5000, PLAIN5000: 40000 };
export function quoteFor(choice: StitchChoice): StitchQuote {
  const subtotal = choice.items.reduce((all, line) => all + ITEMS.find((item) => item.id === line.id)!.price * line.quantity, 0);
  const off = choice.promo === "WARM" ? Math.round(subtotal * 0.1) : 0;
  const to = choice.delivery;
  const chosen = to?.kind === "pickup" ? !!to.shopId : !!to?.methodId;
  const delivery = !chosen ? undefined : to?.kind === "deliver" ? (methodsFor(to.country).find((m) => m.id === to.methodId)?.price ?? 0) : 0;
  const tax = chosen ? (to?.kind === "pickup" || to?.country === "US" ? Math.round((subtotal - off) * 0.08) : 0) : undefined;
  let rest = subtotal - off + (delivery ?? 0) + (tax ?? 0);
  const giftCards = choice.giftCards
    .filter((code) => CARDS[code])
    .map((code) => {
      const amount = Math.min(rest, CARDS[code]);
      rest -= amount;
      return { code, amount, left: CARDS[code] - amount };
    });
  return {
    subtotal,
    ...(off && { promo: { label: "WARM, 10% off", amount: -off } }),
    ...(choice.promo && !off && { promoError: `We don't know the code ${choice.promo}` }),
    delivery,
    tax,
    giftCards,
    ...(choice.giftCards.some((code) => !CARDS[code]) && { giftCardError: "We can't find that gift card" }),
    total: rest,
  };
}

import type { GlacierChoice, GlacierCustomer, GlacierField, GlacierProduct, GlacierQuote, GlacierThing } from "@/components/screens/glacier-checkout-screen";

/* A made up app that plays the sound of places. Every name, price and key is invented. */

function Ice() {
  const bars = [10, 18, 28, 16, 34, 46, 30, 52, 38, 24, 42, 58, 44, 30, 20, 36, 26, 14, 22, 12];
  return (
    <svg viewBox="0 0 400 220" aria-hidden className="block w-full text-brand">
      <rect width="400" height="220" fill="var(--ice)" />
      <circle cx="306" cy="58" r="22" className="fill-surface dark:fill-ink" />
      <g fill="currentColor">
        <path d="M0 132 54 84l34 26 52-58 46 52 30-22 58 60 44-30 82 46v62H0Z" opacity=".22" />
        <path d="m140 52-22 24 18-4 10 12 12-14 12 4Z" className="fill-surface dark:fill-ink" />
        <path d="M0 160 70 122l50 30 62-34 66 38 58-24 94 40v48H0Z" opacity=".45" />
        <path d="M0 186c60-14 110 8 176-4s130-10 224 6v32H0Z" />
      </g>
      <g className="fill-surface dark:fill-ink">
        {bars.map((height, n) => (
          <rect key={n} x={112 + n * 9} y={128 - height / 2} width="4" height={height} rx="2" />
        ))}
      </g>
    </svg>
  );
}

const picture = <Ice />;
export const PRODUCTS: Record<string, GlacierProduct> = {
  once: {
    id: "faraway",
    name: "Faraway for desktop",
    summary: "The sound of far away places, for people who work with headphones on.",
    picture,
    price: { kind: "fixed", amount: 8900 },
    includes: ["The app for Mac and Windows", "A key for three computers", "Updates for a year", "The room where listeners meet"],
  },
  trial: {
    id: "faraway-plus",
    name: "Faraway Plus",
    summary: "Every place we record, on all your devices.",
    picture,
    price: { kind: "fixed", amount: 1200 },
    interval: "month",
    trialDays: 14,
    offer: "30% off for three months",
    includes: ["More than 200 places", "New ones each Friday", "Plays without the internet"],
  },
  seats: {
    id: "faraway-teams",
    name: "Faraway for teams",
    summary: "One bill for everybody in the studio.",
    picture,
    price: { kind: "seats", amount: 800, min: 2, max: 200 },
    interval: "month",
    includes: ["Everything in Plus", "Add and remove people any time", "Shared lists for a room"],
  },
  open: {
    id: "ice-album",
    name: "Under the ice, the album",
    summary: "Nine recordings from below a frozen lake. Pay what you like.",
    picture,
    price: { kind: "open", min: 500, suggested: 1500 },
    includes: ["Nine recordings, 52 minutes", "Files without loss, and MP3"],
  },
  free: {
    id: "ice-pictures",
    name: "Pictures from the lake",
    summary: "Twelve photos for your desktop.",
    picture,
    price: { kind: "free" },
    includes: ["Twelve photos, up to 6K"],
  },
  usage: {
    id: "faraway-api",
    name: "Faraway API",
    summary: "Put our places into your own app.",
    picture,
    price: {
      kind: "usage",
      amount: 2000,
      uses: [
        { label: "Minutes streamed", price: "$0.004 for each" },
        { label: "Places made for you", price: "$12 for each" },
      ],
    },
    interval: "month",
  },
};

export const FIELDS: GlacierField[] = [
  { id: "system", label: "Your computer", kind: "select", options: ["Mac", "Windows", "Both"], required: true },
  { id: "found", label: "How did you find us?", kind: "text" },
  { id: "news", label: "Tell me when a new place is out", kind: "check" },
];

/* Tax in this demo is set by the country. A company with a tax ID pays none. */
const TAX: Record<string, number> = { DE: 19, FR: 20, NL: 21, ES: 21, GB: 20, AU: 10 };
export function quoteFor(product: GlacierProduct, choice: GlacierChoice): GlacierQuote {
  const { price, interval, trialDays, offer } = product;
  const whole = price.kind === "free" ? 0 : price.kind === "open" ? (choice.amount ?? price.min) : price.kind === "seats" ? price.amount * choice.seats : price.amount;
  const good = choice.coupon.toUpperCase() === "ICE20";
  const badTaxId = !!choice.taxId && choice.taxId.replace(/\W/g, "").length < 8;
  const rate = choice.taxId && !badTaxId ? 0 : (TAX[choice.country] ?? 0);
  const label = price.kind === "seats" ? `${choice.seats} people` : product.name;
  const work = (withOffer: boolean, withCoupon: boolean) => {
    const less = withOffer ? Math.round(whole * 0.3) : 0;
    const off = withCoupon ? Math.round((whole - less) * 0.2) : 0;
    const tax = Math.round(((whole - less - off) * rate) / 100);
    return { less, off, tax, total: whole - less - off + tax };
  };
  const first = work(!!offer, good);
  const full = work(false, false).total;
  return {
    lines: whole
      ? [
          { label, amount: whole },
          ...(first.less ? [{ label: "30% off", amount: -first.less }] : []),
          ...(first.off ? [{ label: "ICE20", amount: -first.off }] : []),
          { label: rate ? `Tax, ${rate}%` : "Tax", amount: first.tax },
        ]
      : [],
    dueToday: trialDays ? 0 : first.total,
    later: !interval
      ? undefined
      : trialDays
        ? [
            { amount: first.total, on: "2027-01-07" },
            { amount: full, on: "2027-04-07" },
          ]
        : [{ amount: full, on: "2027-01-24" }],
    ...(choice.coupon && (good ? { coupon: "20% off your first bill" } : { couponError: "We don't know that code" })),
    ...(badTaxId && { taxIdError: "That tax ID is too short" }),
  };
}

export const THINGS: GlacierThing[] = [
  { kind: "key", label: "Your key", value: "FARAWAY-7K2M-QX94-PLN1" },
  { kind: "file", label: "Faraway for Mac", href: "/files/faraway.dmg", size: "84 MB" },
  { kind: "invite", label: "The listeners' room", href: "/room" },
];
export const CUSTOMER: GlacierCustomer = {
  email: "jo@plainui.dev",
  subscriptions: [
    {
      id: "plus",
      name: "Faraway Plus",
      amount: 1200,
      interval: "month",
      status: "active",
      on: "2027-01-12",
      options: [
        { id: "studio", name: "Faraway Studio", amount: 2900 },
        { id: "lite", name: "Faraway Lite", amount: 500 },
      ],
    },
  ],
  orders: [
    { id: "1042", date: "2026-12-24", name: "Faraway for desktop", amount: 8900, status: "paid", things: THINGS },
    { id: "0987", date: "2026-12-12", name: "Faraway Plus", amount: 1200, status: "paid" },
    { id: "0866", date: "2026-10-03", name: "Under the ice, the album", amount: 1500, status: "refunded" },
    { id: "0851", date: "2026-09-28", name: "Pictures from the lake", amount: 0, status: "paid", things: [{ kind: "file", label: "Twelve photos", href: "/files/photos.zip", size: "210 MB" }] },
  ],
  cards: [{ id: "visa", brand: "Visa", last4: "4242" }],
};

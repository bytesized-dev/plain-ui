import type { DuskAccount, DuskCategory, DuskFix, DuskRecurring, DuskTransaction } from "@/components/screens/dusk-budget-screen";
import { seeded } from "./seeded";

/* One made up person and seven months of their money, from a seeded dice, so the page is the same each time. */
export const TODAY = "2026-10-19";

export const CATEGORIES: DuskCategory[] = [
  { id: "home", name: "Rent and home", emoji: "🏠", color: "#8c7ae6", budget: 164_000 },
  { id: "food", name: "Groceries", emoji: "🥬", color: "#4fae8b", budget: 52_000 },
  { id: "eating", name: "Eating out", emoji: "🍜", color: "#e58a5b", budget: 28_000 },
  { id: "around", name: "Getting around", emoji: "🚲", color: "#4d9fd6", budget: 15_000 },
  { id: "fun", name: "Fun", emoji: "🎸", color: "#d668a6", budget: 18_000 },
  { id: "shop", name: "Shopping", emoji: "🧦", color: "#d9b13f", budget: 16_000 },
  { id: "health", name: "Health", emoji: "🩹", color: "#d9626a", budget: 9_000 },
  { id: "subs", name: "Subscriptions", emoji: "📺", color: "#6f8296", budget: 7_500 },
];

export const RECURRING: DuskRecurring[] = [
  { id: "r-rent", name: "Rent, Alder Street", category: "home", amount: -148_000, day: 1 },
  { id: "r-power", name: "Brightline Energy", category: "home", amount: -8_640, day: 12 },
  { id: "r-phone", name: "Gull Telecom", category: "subs", amount: -3_200, day: 6 },
  { id: "r-films", name: "Lantern Films", category: "subs", amount: -1_299, day: 9 },
  { id: "r-gym", name: "Harbor Climbing", category: "health", amount: -4_900, day: 15 },
  { id: "r-music", name: "Tapehead Music", category: "subs", amount: -1_099, day: 22 },
  { id: "r-insure", name: "Kestrel Insurance", category: "home", amount: -2_150, day: 25 },
  { id: "r-pay", name: "Fernway Studio", category: null, amount: 238_400, day: 28 },
];

const roll = seeded(1019);
const between = (low: number, high: number) => Math.round(low + roll() * (high - low));
const pick = <T,>(list: T[]) => list[Math.floor(roll() * list.length)];
const two = (n: number) => String(n).padStart(2, "0");

const PLACES: [string, string[], number, number, number][] = [
  ["food", ["Marlow Market", "Greenlane Grocers", "Corner Basket"], 5, 2_100, 8_900],
  ["eating", ["Noodle Yard", "Kite Pizza", "Tidewater Coffee", "Casa Lumbre"], 4, 480, 4_300],
  ["around", ["City Transit", "Wheelhouse Bikes", "Volt & Fuel"], 7, 640, 3_600],
  ["fun", ["Lantern Cinema", "The Low Stage", "Paper Lantern Books"], 10, 1_200, 5_200],
  ["shop", ["Fold Clothing", "Homeroom", "Orchard Hardware"], 11, 1_400, 7_800],
  ["health", ["Alder Pharmacy", "Dr. Voss"], 21, 1_100, 4_200],
];

const rows: Omit<DuskTransaction, "id">[] = [];
for (let month = 4; month <= 10; month += 1) {
  const at = (day: number) => `2026-${two(month)}-${two(Math.min(day, 28))}`;
  const seen = (on: string) => on < "2026-10-14";
  for (const r of RECURRING) {
    /* This month's climbing has not come through yet, so one of them is late. */
    if (month === 10 && r.id === "r-gym") continue;
    if (at(r.day) <= TODAY) rows.push({ on: at(r.day), name: r.name, amount: r.amount, category: r.category, account: r.amount > 0 || r.id === "r-rent" ? "everyday" : "card", reviewed: seen(at(r.day)), recurring: r.id });
  }
  for (const [category, names, every, low, high] of PLACES)
    for (let day = between(1, every); day <= 28; day += between(Math.ceil(every * 0.6), Math.ceil(every * 1.4))) if (at(day) <= TODAY) rows.push({ on: at(day), name: pick(names), amount: -between(low, high), category, account: "card", reviewed: seen(at(day)) });
  if (at(3) <= TODAY) rows.push({ on: at(3), name: "To rainy day savings", amount: -30_000, category: null, account: "everyday", reviewed: true, excluded: true });
}
rows.push(
  { on: "2026-10-16", name: "Orchard Hardware", amount: -6_420, category: "home", account: "card", reviewed: false },
  { on: "2026-10-16", name: "Orchard Hardware", amount: -6_420, category: "home", account: "card", reviewed: false },
  { on: "2026-10-17", name: "Sam Okafor", amount: -4_500, category: null, account: "everyday", reviewed: false, note: "Concert tickets" },
  { on: "2026-10-18", name: "The Low Stage", amount: -9_600, category: "health", account: "card", reviewed: false },
  { on: "2026-10-19", name: "Marlow Market", amount: -11_240, category: "food", account: "card", reviewed: false },
);

export const TRANSACTIONS: DuskTransaction[] = rows.map((r, n) => ({ id: `t-${n + 1}`, ...r })).sort((a, b) => b.on.localeCompare(a.on) || b.id.localeCompare(a.id));

const find = (name: string, on: string) => TRANSACTIONS.find((t) => t.name === name && t.on === on)!.id;
export const FIXES: DuskFix[] = [
  { id: "f-1", title: "Paid twice?", text: "Orchard Hardware took $64.20 two times on October 16. If one of them is a mistake of the bank, leave it out of your numbers.", action: "Leave one out", transaction: find("Orchard Hardware", "2026-10-16"), change: { excluded: true } },
  { id: "f-2", title: "This looks like fun", text: "The Low Stage is under Health. The last ones were all under Fun.", action: "Move to Fun", transaction: find("The Low Stage", "2026-10-18"), change: { category: "fun" } },
  { id: "f-3", title: "No category yet", text: "Your transfer to Sam says concert tickets.", action: "Put it under Fun", transaction: find("Sam Okafor", "2026-10-17"), change: { category: "fun" } },
];

/** A slow walk that ends at the balance of today. */
const walk = (end: number, step: number, seed: number) => {
  const next = seeded(seed);
  const list = [end];
  for (let n = 1; n < 90; n += 1) list.unshift(Math.max(0, Math.round(list[0] - (next() - 0.42) * step)));
  return list;
};
export const ACCOUNTS: DuskAccount[] = [
  { id: "everyday", name: "Everyday checking", kind: "cash", bank: "Northwind Bank", digits: "8126", balance: 318_622, history: walk(318_622, 26_000, 4), updated: "2026-10-19T07:10:00Z" },
  { id: "rainy", name: "Rainy day savings", kind: "cash", bank: "Harbor Mutual", digits: "3907", balance: 942_000, history: walk(942_000, 9_000, 9), updated: "2026-10-19T02:00:00Z" },
  { id: "plan", name: "Retirement plan", kind: "invested", bank: "Juniper Invest", digits: "2086", balance: 3_864_115, history: walk(3_864_115, 90_000, 14), updated: "2026-10-18T21:00:00Z" },
  { id: "card", name: "Everyday card", kind: "owed", bank: "Northwind Bank", digits: "0927", balance: 71_284, limit: 400_000, history: walk(71_284, 9_000, 22), updated: "2026-10-19T07:10:00Z" },
  { id: "study", name: "Student loan", kind: "owed", bank: "Alder County", digits: "7702", balance: 1_208_400, history: walk(1_208_400, 0, 30).map((v, n) => v + (89 - n) * 420), updated: "2026-10-15T09:00:00Z" },
];

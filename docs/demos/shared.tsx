"use client";

export type Invoice = { id: string; customer: string; status: "Paid" | "Pending" | "Failed"; amount: number; date: string };

export const INVOICES: Invoice[] = [
  { id: "INV-2041", customer: "Harbor Books", status: "Paid", amount: 2400, date: "Dec 18" },
  { id: "INV-2040", customer: "Fern and Co", status: "Pending", amount: 960, date: "Dec 16" },
  { id: "INV-2039", customer: "Oak Supply", status: "Paid", amount: 5120, date: "Dec 12" },
  { id: "INV-2038", customer: "Bright Desk", status: "Failed", amount: 340, date: "Dec 09" },
  { id: "INV-2037", customer: "Tide Studio", status: "Paid", amount: 1280, date: "Dec 04" },
  { id: "INV-2036", customer: "Paper Lane", status: "Pending", amount: 720, date: "Dec 02" },
  { id: "INV-2035", customer: "Marlow", status: "Paid", amount: 8800, date: "Nov 28" },
  { id: "INV-2034", customer: "Juniper", status: "Paid", amount: 430, date: "Nov 21" },
  { id: "INV-2033", customer: "Copperline", status: "Failed", amount: 150, date: "Nov 19" },
];

export const TONE = { Paid: "ok", Pending: "warn", Failed: "danger" } as const;

export const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

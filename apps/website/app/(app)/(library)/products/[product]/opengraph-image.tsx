import { notFound } from "next/navigation";

import { OG_SIZE, ogScreens, shotWidth } from "@/lib/og";
import { shotOf } from "@/lib/og-shot";
import { PRODUCT_CARDS } from "@/lib/showcase";

export const alt = "The name of the app, what it does and one of its screens";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PRODUCT_CARDS.map(({ slug }) => ({ product: slug }));
}

export default async function Image({ params }: { params: Promise<{ product: string }> }) {
  const { product } = await params;
  const card = PRODUCT_CARDS.find(({ slug }) => slug === product);
  if (!card) notFound();
  const shot = await shotOf(card.pictures.dark?.src, shotWidth(1));
  return ogScreens({ kind: card.pro ? "Plain Pro" : "Free app", title: card.title, text: card.line, shots: shot ? [shot] : [] });
}

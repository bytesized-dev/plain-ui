import addresses from "@/content/pro/addresses.json";
import type { ProPiece } from "@/lib/pro";

const ADDRESSES = addresses as Record<string, string>;

/** A page of a product in Plain Pro, opened with a sample person signed in. */
export const inApp = (href: string) => `/preview?to=${encodeURIComponent(href)}`;

/** A flow and a screen run in their app. A block, a component and a screen without an address run alone. */
export function liveOf(piece: ProPiece) {
  const href = ADDRESSES[piece.picture] ?? (piece.kind === "flow" ? piece.flow.href : undefined);
  return href ? inApp(href) : `/view/${(piece as Exclude<ProPiece, { kind: "flow" }>).part.name}`;
}

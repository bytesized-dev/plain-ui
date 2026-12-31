import { createContext, useContext } from "react";

import type { LibraryCard } from "@/lib/latest";
import type { ProductLogo } from "@/lib/product-logos";

/** The groups of a list, each with a page of its own. */
export type ListGroups = { id: string; label: string; title: string; href: string; pro: boolean; /** Free and Pro. */ mixed?: boolean; /** Of the product it is. */ logo?: ProductLogo }[];

/** What a list shows with its filters, for a view of its own that a page hands to it (block-rows.tsx). */
export const Listed = createContext<{ cards: LibraryCard[]; /** What was opened, also before it was sorted another way (item/item-cards.tsx). */ visited?: Set<string> }>({ cards: [] });
export const useListed = () => useContext(Listed);

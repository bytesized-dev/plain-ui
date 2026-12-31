"use client";

import { FilterMenu } from "./filter-menu";
import { ItemCards } from "./item/item-cards";
import { LibraryGrid } from "./library-grid";

/** The library of someone who is signed in. It brings the menu and what opens a card in place, which the window on the landing page has no use for. */
export function MemberLibrary(props: Omit<React.ComponentProps<typeof LibraryGrid>, "Menu" | "Cards" | "sample">) {
  return <LibraryGrid {...props} Menu={FilterMenu} Cards={ItemCards} />;
}

"use client";

import { FilterMenu } from "./filter-menu";
import { LibraryGrid } from "./library-grid";

/** The library of someone who is signed in. It brings the menu, which the window on the landing page has no use for. */
export function MemberLibrary(props: Omit<React.ComponentProps<typeof LibraryGrid>, "Menu" | "sample">) {
  return <LibraryGrid {...props} Menu={FilterMenu} />;
}

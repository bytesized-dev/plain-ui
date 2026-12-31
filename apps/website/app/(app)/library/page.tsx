import type { Metadata } from "next";

import { LibraryPage as Library } from "@/components/site/library-page";

export const metadata: Metadata = { title: "Library", description: "The newest products, screens and blocks of Plain UI, and what you saved.", robots: { index: false }, alternates: { canonical: null } };

/** The home of someone who is signed in (member-home.tsx sends them here from "/"): the library in the app shell. */
export default function LibraryPage() {
  return <Library home="/library" />;
}

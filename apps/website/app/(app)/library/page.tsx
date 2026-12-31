import type { Metadata } from "next";

import { FIRST } from "@/components/site/library-home";
import { MemberLibrary } from "@/components/site/member-library";
import { CollectionPage } from "@/components/site/page-top";
import { latestCards } from "@/lib/latest";
import { library } from "@/lib/library";
import { itemOf } from "@/lib/list-item";

export const metadata: Metadata = { title: "Library", description: "The newest products, screens and blocks of Plain UI, and what you saved.", robots: { index: false }, alternates: { canonical: null } };

/** The home of someone who is signed in (member-home.tsx sends them here from "/"): the library in the app shell. */
export default function LibraryPage() {
  const latest = latestCards(library());
  return (
    <CollectionPage title="Library" text="Products, screens and blocks, newest first.">
      <section aria-label="The library">
        <MemberLibrary first={latest.slice(0, FIRST)} total={latest.length} opens={latest.filter(itemOf).length} />
      </section>
    </CollectionPage>
  );
}

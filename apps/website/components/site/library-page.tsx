import { latestCards } from "@/lib/latest";
import { library } from "@/lib/library";
import { itemOf } from "@/lib/list-item";

import { FIRST } from "./library-home";
import { MemberLibrary } from "./member-library";
import { CollectionPage } from "./page-top";

/** The library at /library, and behind the window to sign in at /signin. */
export function LibraryPage({ home }: { /** The address it stands at. */ home: string }) {
  const latest = latestCards(library());
  return (
    <CollectionPage title="Library" text="Products, screens and blocks, newest first.">
      <section aria-label="The library">
        <MemberLibrary home={home} first={latest.slice(0, FIRST)} total={latest.length} opens={latest.filter(itemOf).length} />
      </section>
    </CollectionPage>
  );
}

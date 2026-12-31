import Link from "next/link";

import { Button } from "@/components/ui/button";
import { mixed, type ListGroup } from "@/lib/list-groups";

import { LibraryList } from "./library-list";
import { CollectionPage } from "./page-top";

export const menuOf = (groups: ListGroup[]) => groups.map(({ id, label, title, href, pro, mixed, logo }) => ({ id, label, title, href, pro, mixed, logo }));

/** The page with every screen or every block. */
export function ListPage({ kind, title, text, groups, rows }: { kind: "screen" | "block"; title: string; text: string; groups: ListGroup[]; /** Shown in place of one long list. */ rows?: React.ReactNode }) {
  return (
    <CollectionPage title={title} text={text}>
      <LibraryList kind={kind} cards={mixed(kind, groups)} groups={menuOf(groups)} rows={rows} />
    </CollectionPage>
  );
}

/** The page of one group: one line in the menu of the page above. */
export function GroupPage({ kind, group, groups }: { kind: "screen" | "block"; group: ListGroup; groups: ListGroup[] }) {
  return (
    <CollectionPage
      title={group.title}
      text={group.text}
      actions={
        kind === "screen" && (group.pro || group.mixed) ? undefined : (
          <Button asChild size="lg" variant="secondary" className="px-5">
            {kind === "block" ? <Link href={`/products/${group.id}`}>See the whole app</Link> : <Link href="/docs/installation">How to install</Link>}
          </Button>
        )
      }
    >
      {/* A list starts anew with each group. */}
      <LibraryList key={group.id} kind={kind} group={group.from} cards={group.cards} groups={menuOf(groups)} at={group.id} />
    </CollectionPage>
  );
}

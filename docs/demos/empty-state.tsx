"use client";

import { BookmarkIcon } from "@/components/icons/bookmark";
import { SearchIcon } from "@/components/icons/search";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";

export default function EmptyStateDemo() {
  return (
    <EmptyState className="max-w-[340px] rounded-(--card-radius) border border-dashed border-line-strong">
      <EmptyStateIcon>
        <BookmarkIcon />
      </EmptyStateIcon>
      <EmptyStateTitle asChild>
        <h2>Nothing saved yet</h2>
      </EmptyStateTitle>
      <EmptyStateDescription>Save a component or a screen, and it waits for you here.</EmptyStateDescription>
      <EmptyStateActions>
        <Button>
          <SearchIcon />
          Look around
        </Button>
        <Button variant="ghost">See an example</Button>
      </EmptyStateActions>
    </EmptyState>
  );
}

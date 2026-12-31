"use client";

/* Shuts and opens the sidebar. It is first in the bar of the panel, so it is in reach either way. */
import { useSyncExternalStore } from "react";

import { PanelLeftIcon } from "@/components/icons/panel-left";
import { getRail, getServerRail, setRail, subscribeRail } from "@/lib/rail";
import { cn } from "@/lib/utils";

export function SidebarToggle({ className }: { className?: string }) {
  const closed = useSyncExternalStore(subscribeRail, getRail, getServerRail);
  return (
    <button
      type="button"
      aria-label={closed ? "Show the sidebar" : "Hide the sidebar"}
      aria-expanded={!closed}
      onClick={() => setRail(!closed)}
      className={cn("hidden size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-2 transition-colors duration-(--motion-fast) hover:bg-hover hover:text-ink focus-ring lg:grid print:hidden", className)}
    >
      <PanelLeftIcon className="size-5" />
    </button>
  );
}

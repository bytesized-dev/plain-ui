/*
 * The way to the public code, in the bar at the top and in the menu of a phone. A star count would go here.
 * The mark is in this file and not in brand-icons.tsx, so the bar of every page doesn't bring all of those.
 * The path is from Simple Icons (CC0). The layouts draw the icon on the server, so it adds no JavaScript to a page.
 */
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BAR } from "./bar-look";

/** The public code. */
const CODE_URL = "https://github.com/cjjutba/plain-ui";

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** The round icon in the bar. data-bar-icon gives it the look of the other buttons on the landing page (landing.css). */
export function GitHubLink({ className }: { className?: string }) {
  return (
    <Button asChild variant="ghost" size="icon" className={cn(BAR, className)}>
      <a href={CODE_URL} target="_blank" rel="noopener" aria-label="Plain UI on GitHub" data-tip="GitHub" data-bar-icon="">
        <Mark className="size-4" />
      </a>
    </Button>
  );
}

/** The row in the menu of a phone, where the bar has no room for the icon. */
export function GitHubRow({ className }: { className?: string }) {
  return (
    <a href={CODE_URL} target="_blank" rel="noopener" className={cn("flex h-12 items-center justify-between border-t border-line px-5 text-[15px] text-ink-2 transition-colors hover:bg-hover hover:text-ink focus-ring-inset", className)}>
      GitHub
      <Mark className="size-4" />
    </a>
  );
}

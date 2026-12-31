"use client";

/*
 * The legal pages, one quiet line at the foot of the sidebar and of the phone menu. The app shell has no
 * footer, so this is where someone finds them there, signed in or not.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINK = "block rounded-sm py-1 text-ink-2 transition-colors hover:text-ink focus-ring";

const LEGAL = [
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/refunds", "Refunds"],
  ["/license", "License"],
];

export function LegalLine({ className }: { className?: string }) {
  const path = usePathname();
  return (
    <nav aria-label="Legal" className={cn("shrink-0 text-[12px] leading-4", className)}>
      <ul className="flex flex-wrap gap-x-3">
        {LEGAL.map(([href, label]) => (
          <li key={href}>
            <Link href={href} data-closes-menu aria-current={path === href ? "page" : undefined} className={cn(LINK, path === href && "text-ink")}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

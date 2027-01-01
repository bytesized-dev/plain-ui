import Link from "next/link";

import { PlainMark } from "@/components/blocks/plain-mark";
import { cn } from "@/lib/utils";

export function Logo({ mark = "size-[22px]", href, className }: { /** The size of the drawing. */ mark?: string; /** Where home is, from useHome. HomeLogo knows it by itself. */ href: string; className?: string }) {
  return (
    <Link data-logo href={href} className={cn("flex w-fit shrink-0 items-center gap-2 rounded-md text-[16px] font-semibold tracking-[-0.015em] focus-ring", className)}>
      <PlainMark className={mark} />
      Plain UI
    </Link>
  );
}

import Link from "next/link";

import { PlainMark } from "@/components/blocks/plain-mark";
import { cn } from "@/lib/utils";

import { HomeLink } from "./home-link";

export function Logo({ mark = "size-[22px]", href, className }: { /** The size of the drawing. */ mark?: string; /** Where home is, from useHome. Without it the link finds out by itself. */ href?: string; className?: string }) {
  const props = {
    "data-logo": true,
    className: cn("flex w-fit shrink-0 items-center gap-2 rounded-md text-[16px] font-semibold tracking-[-0.015em] focus-ring", className),
    children: (
      <>
        <PlainMark className={mark} />
        Plain UI
      </>
    ),
  };
  return href ? <Link href={href} {...props} /> : <HomeLink {...props} />;
}

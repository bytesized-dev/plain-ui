import Link from "next/link";

import { Button } from "@/components/ui/button";
import { NOTIFY } from "@/lib/accounts";
import { cn } from "@/lib/utils";

/** The way to the prices, or to leave an email while Pro can't be bought. Someone who has Pro already doesn't see it. */
export function UnlockPro({ className, variant }: { className?: string; variant?: "secondary" }) {
  return (
    <Button asChild size="lg" variant={variant} className={cn("px-5 pro:hidden", className)}>
      {NOTIFY ? <Link href="/notify">Get notified</Link> : <Link href="/pricing">Unlock Pro</Link>}
    </Button>
  );
}

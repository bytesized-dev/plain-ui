import Link from "next/link";

import { ShadcnCommand } from "@/components/site/install";
import { cn } from "@/lib/utils";

import { LINK } from "./account/box";
import { CopyInstall } from "./copy-install";
import { UnlockPro } from "./unlock-pro";

type Props = { /** What the shadcn CLI installs. */ item: string; free: boolean };

/**
 * How a product gets into an app, under its preview. A free one shows it to everyone. One of Pro shows it only to someone who
 * has Pro, because the command works with their key. It is in the page before MEMBER_SCRIPT runs, so it never appears late.
 */
export function ProductInstall({ item, free }: Props) {
  return (
    <section id="get-it" aria-labelledby="install" className={cn("mt-14 scroll-mt-20 sm:mt-18", !free && "not-pro:hidden")}>
      <h2 id="install" className="mb-5 text-[22px] font-medium tracking-[-0.025em] sm:mb-6">
        Install
      </h2>
      <div className="grid max-w-[640px] gap-2.5 *:min-w-0">
        <ShadcnCommand args={`add ${item}`} />
        {free ? (
          <p className="text-[13px] text-ink-2">
            All of it is free, for Next.js.{" "}
            <Link href="/docs/installation" className={LINK}>
              Add the registry first
            </Link>
          </p>
        ) : (
          <p className="text-[13px] text-ink-2">
            Included in your Pro.{" "}
            <Link href="/account#pro" className={LINK}>
              Your key
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

/**
 * The next step, in the same place for every product: the command, or the way to Pro for someone who hasn't got it. The bar at
 * the top of a wide window says Unlock Pro too, so there this one is `quiet`.
 */
export function ProductAction({ item, title, free, quiet, className }: Props & { title: string; quiet?: boolean; className?: string }) {
  return (
    <div className={cn("shrink-0", className)}>
      {!free && <UnlockPro variant={quiet ? "secondary" : undefined} className="h-9 px-4 text-[14px]" />}
      <CopyInstall item={item} title={title} className={cn(!free && "not-pro:hidden")} />
    </div>
  );
}

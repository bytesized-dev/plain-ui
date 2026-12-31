import Link from "next/link";

import { ShadcnCommand } from "@/components/site/install";
import { NOTIFY } from "@/lib/accounts";
import { cn } from "@/lib/utils";

import { LINK } from "./account/box";
import { CopyInstall } from "./copy-install";
import { UnlockPro } from "./unlock-pro";

type Props = { /** What the shadcn CLI installs. */ item: string; free: boolean };

/** How a product gets into an app, under its preview. It is the same for a free one and one of Pro. The command opens nothing: the key does. */
export function ProductInstall({ item, free }: Props) {
  return (
    <section id="get-it" aria-labelledby="install" className="mt-14 scroll-mt-20 sm:mt-18">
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
          <>
            <p className="text-[13px] text-ink-2 pro:hidden">
              It works with the key that comes with Pro.{" "}
              <Link href={NOTIFY ? "/notify" : "/pricing"} className={LINK}>
                {NOTIFY ? "Get notified" : "See pricing"}
              </Link>
            </p>
            <p className="text-[13px] text-ink-2 not-pro:hidden">
              Included in your Pro.{" "}
              <Link href="/account#pro" className={LINK}>
                Your key
              </Link>
            </p>
          </>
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

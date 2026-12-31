"use client";

/*
 * What stands under the free icons for who doesn't have Pro: how many more there are of this kind, over faded
 * pictures of some of them, with the ways to unlock them. The Pro icons themselves are not on the wall.
 */
import { useId } from "react";
import Link from "next/link";

import { ProIconSmall } from "@/components/docs/pro-icon";
import type { IconVariant } from "@/components/icons/icon";
import { join, useWho } from "@/components/site/account/who";
import { ProBadge } from "@/components/site/pro-badge";
import { UnlockPro } from "@/components/site/unlock-pro";
import { Button } from "@/components/ui/button";

import type { ListedIcon } from "./types";

/* Enough for two rows in a very wide window. What doesn't fit is cut off. */
const PICTURES = 96;

const WORDS = "cursor-pointer rounded-sm underline underline-offset-2 hover:text-ink focus-ring";

/** In its place for who has Pro or gave a key, until the drawings are here. */
export function ProWait({ count, failed, onRetry }: { count: number; failed: boolean; onRetry: () => void }) {
  return (
    <div role="status" className="mt-10 grid justify-items-center gap-3 rounded-3xl border border-line px-5 py-10 text-center first:mt-0 print:hidden">
      {failed ? (
        <>
          <p className="text-[14px] text-ink-2">Your Pro icons didn&apos;t load.</p>
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </>
      ) : (
        <p className="text-[14px] text-ink-2">
          Unlocking {count.toLocaleString("en")} Pro {count === 1 ? "icon" : "icons"}
        </p>
      )}
    </div>
  );
}

export function FullSet({ icons, title, style, onKey }: {
  /** The ones that are locked. */
  icons: readonly ListedIcon[];
  title: string;
  style: IconVariant;
  /** Asks for a license key, where one can be used. */
  onKey?: () => void;
}) {
  const heading = useId();
  const who = useWho();
  return (
    <section aria-labelledby={heading} className="mt-10 overflow-hidden rounded-3xl border border-line first:mt-0 pro:hidden print:hidden">
      {/* Two rows that fade out, and the words start where they are almost gone. */}
      <div aria-hidden="true" className="flex h-[132px] flex-wrap content-start justify-center gap-2 overflow-hidden px-3 pt-3 text-ink opacity-45 [mask-image:linear-gradient(to_bottom,black_20%,transparent)]">
        {icons.slice(0, PICTURES).map((icon) => (
          <span key={icon.name} className="grid size-14 place-items-center rounded-xl bg-fill/60">
            {icon.sheet && <ProIconSmall sheet={icon.sheet} variant={style} size={24} />}
          </span>
        ))}
      </div>
      <div className="relative -mt-6 grid justify-items-center gap-4 px-5 pb-9 text-center">
        <ProBadge />
        <div className="grid gap-1.5">
          <h2 id={heading} className="text-[18px] font-semibold tracking-[-0.015em] text-balance">
            {title}
          </h2>
          <p className="text-[13.5px] text-balance text-ink-2">In every style, with their motion, as React or SVG.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <UnlockPro />
          {onKey && (
            <Button variant="secondary" size="lg" onClick={onKey} className="px-5">
              I have a key
            </Button>
          )}
        </div>
        {/* Someone can be signed in and have bought Pro with another email, which looks like a lock that is broken. */}
        {onKey && who === "visitor" && (
          <p className="text-[13px] text-ink-2">
            Already bought Pro?{" "}
            <button type="button" onClick={() => join({ title: "Sign in", wish: { next: window.location.pathname + window.location.search } })} className={WORDS}>
              Sign in
            </button>
          </p>
        )}
        {onKey && who === "free" && (
          <p className="text-[13px] text-balance text-ink-2">
            Your account has no Pro. Bought it with another email?{" "}
            <Link href="/account" className={WORDS}>
              Find your purchase
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

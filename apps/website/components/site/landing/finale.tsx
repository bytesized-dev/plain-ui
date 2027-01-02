import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { CopyButton } from "@/components/ui/copy-button";
import { REGISTRY_ADD, RUNNERS } from "@/lib/install";
import { shotOf } from "@/lib/shots";
import { cn } from "@/lib/utils";

import { GLASS, PILL, SOLID, TEXT, TITLE } from "./look";

/* All of these are free, because the words under them say so. */
const PHONES = ["panel-auth", "tiles-onboarding", "meadow-home", "wave-auth", "wallpaper-board", "chunky-onboarding", "pastel-calendar", "lilac-auth", "deck-onboarding"].map((name) => shotOf(`${name}-screen`).phone);
/* Step 1 of the installation page: after it, every free part can be added by its name. */
const COMMAND = `${RUNNERS.npm} shadcn@latest ${REGISTRY_ADD}`;

/** The last words of the landing page, of Pro and of Pricing, under a wheel of screens. The light of the footer starts at the command. `other` is where the second button leads. */
export function Finale({ other = { href: "/pricing", label: "See pricing" } }: { other?: { href: string; label: string } }) {
  return (
    <section className="relative mt-[76px] overflow-x-clip px-4 text-center sm:mt-[120px] sm:px-8">
      <div aria-hidden className="ld-wheel">
        <div>
          {/* Ten degrees apart. A quarter turn is nine of them, and there is that many more on the side they come from. */}
          {Array.from({ length: 20 }, (_, n) => ({ n: n - 14, picture: PHONES[(n + 4) % PHONES.length] })).map(({ n, picture }) => (
            <span key={n} style={{ "--n": n } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already small, and in the right size */}
              <img src={picture.src} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />
            </span>
          ))}
        </div>
      </div>
      <div className="relative z-10">
        <h2 data-end-words className={TITLE}>
          Add Plain UI to your app
        </h2>
        <p data-end-words className={`${TEXT} mx-auto mt-3.5 max-w-[580px]`}>
          Connect the library once. <br className="sm:hidden" />
          Then add any free part by name.
        </p>
        <div data-end-words className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/screens" className={cn(PILL, SOLID)}>
            Browse the library <ArrowRightIcon className="size-4" />
          </Link>
          {/* Someone with Pro is never asked to buy it. */}
          <Link href={other.href} className={cn(PILL, GLASS, other.href === "/pricing" && "pro:hidden")}>
            {other.label}
          </Link>
        </div>
        <div data-beam-end className="mx-auto mt-9 flex w-fit max-w-full items-center gap-2 rounded-3xl border border-line bg-page has-[code:focus-visible]:focus-outline py-1.5 pr-1.5 pl-5">
          {/* One row, also on a phone: its end fades out there, and it can be moved sideways. The fade would cut off a focus ring, so the box has it. */}
          <code className="min-w-0 text-left font-mono text-[12.5px] leading-5 max-sm:overflow-x-auto max-sm:whitespace-nowrap max-sm:[mask-image:linear-gradient(to_right,black_calc(100%-36px),transparent)] max-sm:[scrollbar-width:none] max-sm:after:inline-block max-sm:after:w-9 max-sm:after:content-[''] sm:text-[13.5px] sm:[overflow-wrap:anywhere] outline-none">{COMMAND}</code>
          <CopyButton value={COMMAND} label="Copy the command" />
        </div>
      </div>
    </section>
  );
}

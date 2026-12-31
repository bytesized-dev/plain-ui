import Link from "next/link";

import { WHOLE_PAGES } from "@/lib/ahead";
import type { Pictures } from "@/lib/pro";
import type { ProductLogo } from "@/lib/product-logos";
import { cn } from "@/lib/utils";

import { LogoTile } from "./logo-tile";
import { NewBadge } from "./new-badge";
import { PagePicture } from "./page-picture";
import { ProBadge } from "./pro-badge";

export type ShowcaseItem = { href: string; title: string; logo: ProductLogo; pictures: Pictures; /** Its film (lib/films.ts). Only the lists play it, and here its first picture stands. */ film?: string; pro: boolean; /** A few words under its name. */ note?: string; /** It is new until then (lib/new.ts). */ newUntil?: number };

const SIZES = "(min-width: 1440px) 453px, (min-width: 768px) 32vw, 46vw";

/** The products as whole pages. The picture is the link, with its name under it. */
export function Showcase({ products, eager = false, marksNew = false, className }: { products: ShowcaseItem[]; /** The new ones have a badge. */ marksNew?: boolean; /** It is at the top of its page, so the first picture loads at once. */ eager?: boolean; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:gap-x-6 lg:gap-y-12", className)}>
      {products.map(({ href, title, logo, pictures, film, pro, note, newUntil }, n) => (
        <li key={href} className="min-w-0">
          <Link href={href} prefetch={WHOLE_PAGES ? false : undefined} className="relative block rounded-xl focus-ring sm:rounded-card">
            <span data-item-box className="block rounded-xl sm:rounded-card">
              <PagePicture still film={film} pictures={pictures} sizes={SIZES} eager={eager && n === 0} />
            </span>
            <span className="mt-2.5 flex items-center gap-2 text-[13.5px] leading-5 font-medium sm:mt-3 sm:text-[15px]">
              <LogoTile logo={logo} className="size-8 sm:size-6" />
              {/* On a phone the badge goes under the name, which needs the width. So it does elsewhere when it is long. */}
              <span className="flex min-w-0 flex-col items-start gap-0.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-1">
                <span className="max-w-full truncate">{title}</span>
                {pro && <ProBadge small />}
              </span>
            </span>
            {note && <span className="mt-0.5 block text-[13.5px] leading-5 text-ink-2">{note}</span>}
            {/* On the right, because an app has its logo at the top left. */}
            {marksNew && <NewBadge onPicture until={newUntil} className="absolute end-2 top-2" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

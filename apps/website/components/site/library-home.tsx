import Link from "next/link";

import { WHOLE_PAGES } from "@/lib/ahead";
import { COMPONENTS } from "@/lib/catalog";
import { ICON_CATEGORIES } from "@/lib/icons";
import { PRO_PRODUCTS, SCREEN_KINDS, partsOfKind } from "@/lib/pro";
import { SCREEN_CATEGORIES } from "@/lib/screens";
import { cn } from "@/lib/utils";

import { ProBadge } from "./pro-badge";

/** How many cards the page carries. The rest come when someone asks for them. */
export const FIRST = 12;
/** How many names a column has. */
const NAMES = 5;

type Name = { label: string; href: string; pro?: boolean };
type Column = { title: string; href: string; names: Name[] };

/* A block from five products, by the name of its picture. */
const BLOCKS = ["loft-composer", "coffer-invoices", "weft-review-list", "vane-query-builder", "alcove-colour-picker"];
/* The parts people look for most. */
const PARTS = ["button", "dialog", "calendar", "data-table", "command"];

/** The names at the top of the library. */
const COLUMNS: Column[] = [
  { title: "Products", href: "/products", names: [...PRO_PRODUCTS].sort((a, b) => Number(b.free) - Number(a.free)).map(({ title, slug, free }) => ({ label: title.replace(/ app$/, ""), href: `/products/${slug}`, pro: !free })) },
  {
    title: "Screens",
    href: "/screens",
    names: [
      ...SCREEN_CATEGORIES.map(({ id, label }) => ({ label, href: `/screens/${id}` })),
      /* The rest is Pro. One line says so, and the free names have no badge between them. */
      { label: `${SCREEN_KINDS.length - SCREEN_CATEGORIES.length} more in Pro`, href: "/screens?show=pro" },
    ],
  },
  { title: "Blocks", href: "/blocks", names: BLOCKS.flatMap((name) => PRO_PRODUCTS.flatMap((product) => partsOfKind(product, "block").filter((part) => part.name === name).map(({ title, slug }) => ({ label: title, href: `/products/${product.slug}/${slug}`, pro: !product.free })))) },
  { title: "Components", href: "/components", names: PARTS.map((name) => ({ label: COMPONENTS.find((one) => one.name === name)!.title, href: `/components/${name}` })) },
  { title: "Icons", href: "/icons", names: ICON_CATEGORIES.map(({ id, label }) => ({ label: label.split(" and ")[0], href: `/icons#icons-${id}` })) },
];

/** Five columns of names. On a phone the pictures come first, and the menu of the bar has these too. The window on the landing page shows them as well. */
export function LibraryNames({ badges = true }: { badges?: boolean }) {
  return (
    <nav aria-label="The library" className="grid gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-[repeat(5,auto)] lg:justify-between max-sm:hidden">
      {COLUMNS.map(({ title, href, names }, n) => (
        <div key={title} className={cn("min-w-0", n > 2 && "max-lg:hidden")}>
          <h2 className="text-[14px] font-medium">
            <Link href={href} className="rounded-sm transition-colors hover:text-ink-2 focus-ring">
              {title}
            </Link>
          </h2>
          <ul role="list" className="mt-3 grid gap-1">
            {names.slice(0, NAMES).map(({ label, href, pro }) => (
              <li key={href} className="flex min-w-0 items-center gap-2">
                <Link href={href} prefetch={WHOLE_PAGES ? false : undefined} className="truncate rounded-sm text-[14.5px] leading-[1.6] text-ink-2 transition-colors hover:text-ink focus-ring">
                  {label}
                </Link>
                {pro && badges && <ProBadge small />}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The room at the sides of the library. */
export const LIBRARY_ROOM = "px-5 sm:px-8 lg:px-6";
/** The room between the names and the pictures. */
export const LIBRARY_GAP = "sm:mt-12";
export const LIBRARY_TOP = "pt-7 sm:pt-10";

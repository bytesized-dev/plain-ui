import "../../sales.css";

import { statSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { Finale } from "@/components/site/landing/finale";
import { GLASS, PILL, SOLID, TEXT, TITLE } from "@/components/site/landing/look";
import { ProductIcon } from "@/components/site/product-icon";
import { BySale } from "@/components/site/sale";
import { Also } from "@/components/site/sales/also";
import { Apps, type App } from "@/components/site/sales/apps";
import { Head, Hello, Part } from "@/components/site/sales/part";
import { Shelf, type ShelfSet } from "@/components/site/sales/shelf";
import { Backend } from "@/components/site/sales/backend";
import { WhatIf, type Case } from "@/components/site/sales/what-if";
import { NOTIFY } from "@/lib/accounts";
import { ON_SALE, PRICE, SALE } from "@/lib/pricing";
import { PAID_PRODUCTS, PRO_SCREENS, PRO_SETS, closeUp, findProScreen, findProduct, partsOfKind, pictureName, picturesOf, viewPictures, type ProProduct } from "@/lib/pro";
import { inApp } from "@/lib/pro-live";
import { PRODUCT_CARDS } from "@/lib/showcase";
import { thumbFile } from "@/lib/thumbs";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Plain Pro",
  description: `${PAID_PRODUCTS.length} whole apps as React code and ${PRO_SCREENS.length} more screens, for $${PRICE.full} once or $${PRICE.yearly} a year.${ON_SALE ? "" : " Look inside every page before it goes on sale."}`,
};

/* The booking app comes first: its calendar says at a glance how much is done. Then the order of the products page. */
const FIRST = "booking-app";
/** Three columns of six. The smallest app has 19 screens. */
const ON_WALL = 18;

/** The screens with the most on them, in their own order. A picture with more on it is a larger file, and that is all this looks at. */
function fullest(product: ProProduct) {
  const all = partsOfKind(product, "screen").map((screen) => thumbFile(pictureName(screen.name), "light"));
  const size = new Map(all.map((src) => [src, statSync(join(process.cwd(), "public", src)).size]));
  const kept = new Set([...all].sort((a, b) => size.get(b)! - size.get(a)!).slice(0, ON_WALL));
  return all.filter((src) => kept.has(src));
}

const APPS: App[] = PRODUCT_CARDS.filter(({ pro }) => pro)
  .sort((a, b) => Number(b.slug === FIRST) - Number(a.slug === FIRST))
  .map(({ slug, title, line, pictures, screens }) => {
    const product = findProduct(slug)!;
    return { slug, title, line, screens, live: inApp(product.href), logo: <ProductIcon slug={slug} />, wide: pictures.dark!, phone: pictures.phoneDark ?? pictures.phone!, pages: fullest(product) };
  });

const viewOf = (screen: string, view: string) => viewPictures(findProScreen(screen)!.screen).find(({ id }) => id === view)!.picture;
/* What goes wrong in a real product. Each one is a screen of Pro in that very state. */
const CASES: Case[] = [
  { name: "Card declined", ends: "the card is declined?", href: "/screens/fold-booking-screen", picture: viewOf("fold-booking-screen", "declined"), crop: [0.385, 0.075, 0.33] },
  { name: "Seat taken", ends: "somebody took the seat?", href: "/screens/coach-booking-screen", picture: closeUp("coach-booking-screen", "taken")!, crop: [0, 0, 0.72] },
  { name: "Renewal fails", ends: "a renewal fails?", href: "/screens/popup-membership-screen", picture: closeUp("popup-membership-screen", "late")! },
  { name: "Sold out", ends: "it sells out in the cart?", href: "/screens/brick-checkout-screen", picture: viewOf("brick-checkout-screen", "sold"), crop: [0.08, 0.11, 0.53] },
  { name: "Cancelling", ends: "a customer wants to leave?", href: "/screens/frost-billing-screen", picture: closeUp("frost-billing-screen", "offer")! },
  { name: "Delete all", ends: "a delete hits every row?", href: "/screens/cells-tables-screen", picture: closeUp("cells-tables-screen", "confirm")! },
];

/* The kinds in the order of what most people build, and the screens of each that stand first. */
const SHELF: [set: string, screens: string[]][] = [
  ["money", ["midnight-business", "tide-trading", "cobalt-stocks", "ember-wealth", "lime-transfer"]],
  ["billing", ["brick-checkout", "cinema-cancel", "claret-checkout", "grape-upgrade", "pebble-plan"]],
  ["booking", ["indigo-booking", "confetti-booking", "cover-booking", "fares-booking", "courts-booking"]],
  ["studio", ["vibe-images", "camera-video", "bloom-session", "presets-effects", "atelier-product"]],
  ["console", ["ember-dashboard", "strata-deploy", "flare-incident", "cells-tables", "emerald-database"]],
  ["teamwork", ["focus-issues", "violet-analytics", "rainbow-projects", "plum-chat", "charcoal-timeline"]],
  ["applications", ["hearth-mortgage", "wharf-visa", "fern-insurance", "prism-loan", "inkwell-signing"]],
];
const SETS: ShelfSet[] = SHELF.map(([id, names]) => {
  const set = PRO_SETS.find((one) => one.id === id)!;
  return { id, label: set.label, count: set.screens.length, screens: names.map((name) => ({ name: `${name}-screen`, title: findProScreen(`${name}-screen`)!.screen.title, phone: picturesOf(`${name}-screen`).phone! })) };
});

const NOW = <BySale sale={SALE.price} normal={PRICE.full} />;
const GET = ON_SALE ? <span>Unlock Pro for ${NOW}</span> : NOTIFY ? "Get notified" : "See pricing";
const GET_HREF = !ON_SALE && NOTIFY ? "/notify" : "/pricing";

export default function ProPage() {
  return (
    <div data-landing data-sales className="[overflow-wrap:break-word]">
      <Hello title="Start with a finished app">
        Pro has {PAID_PRODUCTS.length} of them in React. Pick one and make it yours.
      </Hello>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5 px-4">
        <Link href={GET_HREF} className={cn(PILL, SOLID, "pro:hidden")}>
          {GET} <ArrowRightIcon className="size-4" />
        </Link>
        <Link href="/products" className={cn(PILL, GLASS)}>
          Browse the apps
        </Link>
      </div>
      <Apps apps={APPS} />
      <Part id="hard-parts">
        <WhatIf cases={CASES} />
      </Part>
      <Part id="more-screens" wide>
        <Shelf title={`${PRO_SCREENS.length} more screens to mix in`} sets={SETS} />
      </Part>
      <Part id="parts">
        <Head title="And everything around them" />
        <Also />
      </Part>
      <Part id="yours">
        <Backend />
      </Part>
      <Part id="price" className="text-center pro:hidden">
        <div aria-hidden className="flex justify-center -space-x-3">
          {APPS.map((app) => (
            <span key={app.slug} className="rounded-[27%] ring-3 ring-page [&>span]:size-10 sm:[&>span]:size-12">
              {app.logo}
            </span>
          ))}
        </div>
        <h2 className={cn(TITLE, "mt-7")}>
          All of it for ${NOW}
        </h2>
        <p className={cn(TEXT, "mx-auto mt-3 max-w-[34em] text-balance")}>
          {ON_SALE ? <BySale sale={`Paid once, until ${SALE.day}. Then $${PRICE.full}.`} normal="Paid once. Nothing renews." /> : "Paid once. Not on sale yet."}
        </p>
        <Link href={GET_HREF} className={cn(PILL, SOLID, "mt-6")}>
          {GET} <ArrowRightIcon className="size-4" />
        </Link>
      </Part>
      <Finale />
    </div>
  );
}
